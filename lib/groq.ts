import { createOpenAI } from "@ai-sdk/openai";

/**
 * Groq provider adapter for AI SDK v5
 * (OpenAI-compatible endpoint)
 */
export const groq = createOpenAI({
  baseURL: "https://api.groq.com/openai/v1",
  apiKey: process.env.GROQ_API_KEY!,
});
