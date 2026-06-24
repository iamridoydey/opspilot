import { streamText } from "ai";
import { z } from "zod";

import { auth } from "@/auth";
import {
  createMessage,
  getConversationForUser,
  getMessagesForConversation,
} from "@/lib/db";
import { getAssistant, isAssistantType } from "@/lib/assistants";
import { jsonError } from "@/lib/http";
import { groq } from "@/lib/groq";

/* ---------------- CONFIG ---------------- */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ---------------- VALIDATION ---------------- */

const chatRequestSchema = z.object({
  conversationId: z.string().uuid(),
  content: z.string().min(1).max(12000),
});

/* ---------------- ROUTE ---------------- */

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return jsonError("Unauthorized", 401);
  }

  const body = await req.json();
  const parsed = chatRequestSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError("Invalid request", 422);
  }

  const { conversationId, content } = parsed.data;

  const conversation = await getConversationForUser(
    conversationId,
    session.user.id,
  );

  if (!conversation) {
    return jsonError("Conversation not found", 404);
  }

  /* ---------------- SAVE USER MESSAGE ---------------- */

  const userMessage = content.trim();

  await createMessage({
    conversationId: conversation.id,
    role: "user",
    content: userMessage,
  });

  /* ---------------- LOAD HISTORY ---------------- */

  const dbMessages = await getMessagesForConversation(conversation.id);

  const messages = dbMessages.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  /* ---------------- SAFE ASSISTANT ---------------- */

  const assistantType = isAssistantType(conversation.assistant_type)
    ? conversation.assistant_type
    : "terraform";

  const assistant = getAssistant(assistantType);

  /* ---------------- GROQ MODEL (AI SDK WRAPPER) ---------------- */

  const result = streamText({
    model: groq("llama-3.1-8b-instant"),

    system: assistant.systemPrompt,
    messages,
    // removed unknown property `maxOutputTokens` which is not accepted by the SDK

    onFinish: async ({ text }) => {
      const finalText = text.trim();

      if (!finalText) return;

      await createMessage({
        conversationId: conversation.id,
        role: "assistant",
        content: finalText,
      });
    },
  });
  return result.toTextStreamResponse();
}
