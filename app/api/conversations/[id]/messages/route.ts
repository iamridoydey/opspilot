import { auth } from "@/auth";
import { getConversationForUser, getMessagesForConversation } from "@/lib/db";
import { jsonError } from "@/lib/http";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: RouteContext) {
  const session = await auth();

  if (!session?.user?.id) {
    return jsonError("Unauthorized", 401);
  }

  const { id } = await context.params;
  const conversation = await getConversationForUser(id, session.user.id);

  if (!conversation) {
    return jsonError("Conversation not found", 404);
  }

  const messages = await getMessagesForConversation(id);
  return Response.json({ conversation, messages });
}
