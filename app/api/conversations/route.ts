import { auth } from "@/auth";
import { createConversation, getConversationsByUser } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { isAssistantType } from "@/lib/assistants";
import { createConversationTitle } from "@/lib/titles";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return jsonError("Unauthorized", 401);
  }

  const conversations = await getConversationsByUser(session.user.id);
  return Response.json({ conversations });
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return jsonError("Unauthorized", 401);
  }

  const body = (await request.json()) as {
    assistantType?: string;
    title?: string;
    firstMessage?: string;
  };

  if (typeof body.assistantType !== "string" || !isAssistantType(body.assistantType)) {
    return jsonError("Invalid assistant type", 422);
  }

  const titleSource =
    typeof body.title === "string"
      ? body.title
      : typeof body.firstMessage === "string"
        ? body.firstMessage
        : "New conversation";

  const conversation = await createConversation({
    userId: session.user.id,
    title: createConversationTitle(titleSource),
    assistantType: body.assistantType,
  });

  return Response.json({ conversation }, { status: 201 });
}
