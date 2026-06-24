import { neon } from "@neondatabase/serverless";
import type { AssistantType } from "@/lib/assistants";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not configured.");
}

/* ---------------- DATABASE CLIENT ---------------- */

export const sql = neon(databaseUrl);

/* ---------------- RETRY WRAPPER ---------------- */

async function withRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: unknown) {
      const cause =
        err instanceof Error ? (err.cause as Error | undefined) : undefined;

      const isTimeout =
        (err instanceof Error && err.message.includes("fetch failed")) ||
        cause?.message?.includes("ETIMEDOUT");

      if (isTimeout && i < retries - 1) {
        await new Promise((res) => setTimeout(res, 300 * (i + 1)));
        continue;
      }

      throw err;
    }
  }

  throw new Error("Unreachable");
}

/* ---------------- TYPES ---------------- */

export type DbUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  created_at: string;
};

export type Conversation = {
  id: string;
  user_id: string;
  title: string;
  assistant_type: AssistantType;
  created_at: string;
};

export type ChatMessage = {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

/* ---------------- USERS ---------------- */

export async function upsertOAuthUser(input: {
  email: string;
  name: string | null;
  image: string | null;
}) {
  return withRetry(async () => {
    const [user] = await sql`
      INSERT INTO users (email, name, image)
      VALUES (${input.email}, ${input.name}, ${input.image})
      ON CONFLICT (email)
      DO UPDATE SET
        name = EXCLUDED.name,
        image = EXCLUDED.image
      RETURNING id, email, name, image, created_at
    `;

    return user;
  });
}

export async function getUserByEmail(email: string) {
  return withRetry(async () => {
    const [user] = await sql`
      SELECT id, email, name, image, created_at
      FROM users
      WHERE email = ${email}
      LIMIT 1
    `;

    return user ?? null;
  });
}

/* ---------------- CONVERSATIONS ---------------- */

export async function createConversation(input: {
  userId: string;
  title: string;
  assistantType: AssistantType;
}) {
  return withRetry(async () => {
    const [conversation] = await sql`
      INSERT INTO conversations (user_id, title, assistant_type)
      VALUES (${input.userId}, ${input.title}, ${input.assistantType})
      RETURNING id, user_id, title, assistant_type, created_at
    `;

    return conversation;
  });
}

/**
 * FIXED: always returns safe array (prevents empty sidebar bug)
 */
export async function getConversationsByUser(userId: string) {
  return withRetry(async () => {
    const rows = await sql`
      SELECT id, user_id, title, assistant_type, created_at
      FROM conversations
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
    `;

    return rows ?? [];
  });
}

export async function getConversationForUser(
  conversationId: string,
  userId: string,
) {
  return withRetry(async () => {
    const [conversation] = await sql`
      SELECT id, user_id, title, assistant_type, created_at
      FROM conversations
      WHERE id = ${conversationId} AND user_id = ${userId}
      LIMIT 1
    `;

    return conversation ?? null;
  });
}

/* ---------------- MESSAGES ---------------- */

export async function createMessage(input: {
  conversationId: string;
  role: "user" | "assistant";
  content: string;
}) {
  return withRetry(async () => {
    const [message] = await sql`
      INSERT INTO messages (conversation_id, role, content)
      VALUES (${input.conversationId}, ${input.role}, ${input.content})
      RETURNING id, conversation_id, role, content, created_at
    `;

    return message;
  });
}

/**
 * FIXED: safe empty fallback (prevents UI crash)
 */
export async function getMessagesForConversation(conversationId: string) {
  return withRetry(async () => {
    const rows = await sql`
      SELECT id, conversation_id, role, content, created_at
      FROM messages
      WHERE conversation_id = ${conversationId}
      ORDER BY created_at ASC
    `;

    return rows ?? [];
  });
}
