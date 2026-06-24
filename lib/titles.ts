export function createConversationTitle(content: string) {
  const clean = content.replace(/\s+/g, " ").trim();

  if (!clean) {
    return "Untitled conversation";
  }

  return clean.length > 56 ? `${clean.slice(0, 56).trim()}...` : clean;
}
