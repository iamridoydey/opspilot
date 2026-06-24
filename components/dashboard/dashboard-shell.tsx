"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { signOut } from "next-auth/react";
import {
  Bot,
  Boxes,
  Container,
  GitBranch,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Send,
  TerminalSquare,
  X,
} from "lucide-react";

import { assistants, type AssistantType } from "@/lib/assistants";
import { MarkdownMessage } from "@/components/chat/markdown-message";

type User = {
  name: string;
  email: string;
  image: string | null;
};

type Conversation = {
  id: string;
  user_id: string;
  title: string;
  assistant_type: AssistantType;
  created_at: string;
};

type Message = {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

type UiMessage = Pick<Message, "role" | "content"> & {
  id: string;
  isStreaming?: boolean;
};

const iconMap = {
  terraform: Boxes,
  kubernetes: Container,
  dockerfile: TerminalSquare,
  cicd: GitBranch,
};

export function DashboardShell({ user }: { user: User }) {
  const [selectedAssistant, setSelectedAssistant] =
    useState<AssistantType>("terraform");

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);

  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeAssistant = useMemo(
    () =>
      assistants.find((assistant) => assistant.id === selectedAssistant) ??
      assistants[0],
    [selectedAssistant],
  );

  const refreshConversations = useCallback(async () => {
    const response = await fetch("/api/conversations", { cache: "no-store" });

    if (!response.ok) {
      setIsLoadingConversations(false);
      return;
    }

    const data = (await response.json()) as { conversations: Conversation[] };
    setConversations(data.conversations);
    setIsLoadingConversations(false);
  }, []);

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function openConversation(conversation: Conversation) {
    setActiveConversationId(conversation.id);
    setSelectedAssistant(conversation.assistant_type);
    setIsSidebarOpen(false);

    const response = await fetch(
      `/api/conversations/${conversation.id}/messages`,
      { cache: "no-store" },
    );

    if (!response.ok) return;

    const data = (await response.json()) as { messages: Message[] };

    setMessages(
      data.messages.map((message) => ({
        id: message.id,
        role: message.role,
        content: message.content,
      })),
    );
  }

  function startNewChat(assistantType = selectedAssistant) {
    abortControllerRef.current?.abort();
    setSelectedAssistant(assistantType);
    setActiveConversationId(null);
    setMessages([]);
    setInput("");
    setIsSending(false);
    setIsSidebarOpen(false);
  }

  async function ensureConversation(content: string) {
    if (activeConversationId) return activeConversationId;

    const response = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assistantType: selectedAssistant,
        firstMessage: content,
      }),
    });

    if (!response.ok) throw new Error("Could not create conversation.");

    const data = (await response.json()) as { conversation: Conversation };

    setActiveConversationId(data.conversation.id);
    setConversations((current) => [data.conversation, ...current]);

    return data.conversation.id;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const content = input.trim();

    if (!content || isSending) return;

    setInput("");
    setIsSending(true);

    const userMessage: UiMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
    };

    const assistantMessageId = crypto.randomUUID();

    const assistantMessage: UiMessage = {
      id: assistantMessageId,
      role: "assistant",
      content: "",
      isStreaming: true,
    };

    setMessages((current) => [...current, userMessage, assistantMessage]);

    try {
      const conversationId = await ensureConversation(content);

      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, content }),
        signal: abortController.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error("AI request failed.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let done = false;

      while (!done) {
        const read = await reader.read();
        done = read.done;

        if (read.value) {
          const chunk = decoder.decode(read.value, { stream: true });

          for (const char of chunk) {
            await new Promise((res) => setTimeout(res, 8));

            setMessages((current) =>
              current.map((msg) =>
                msg.id === assistantMessageId
                  ? { ...msg, content: msg.content + char }
                  : msg,
              ),
            );
          }
        }
      }

      setMessages((current) =>
        current.map((msg) =>
          msg.id === assistantMessageId ? { ...msg, isStreaming: false } : msg,
        ),
      );

      refreshConversations();
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        setMessages((current) =>
          current.map((msg) =>
            msg.id === assistantMessageId
              ? {
                  ...msg,
                  isStreaming: false,
                  content: "Sorry, OpsPilot could not complete this request.",
                }
              : msg,
          ),
        );
      }
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="flex h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.10),transparent_35%),#050816] text-slate-100">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-80 flex-col border-r border-slate-800 bg-slate-950 transition-transform duration-300 lg:static lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10">
              <Bot className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <p className="font-semibold text-white">OpsPilot</p>
              <p className="text-xs text-slate-500">AI DevOps Assistant</p>
            </div>
          </div>

          <button
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-900 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-800 p-4">
          <button
            onClick={() => startNewChat()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950"
          >
            <Plus className="h-4 w-4" />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <p className="mb-3 text-xs uppercase tracking-[0.22em] text-slate-500">
            Assistants
          </p>

          {assistants.map((assistant) => {
            const Icon = iconMap[assistant.id] ?? MessageSquare;

            const isActive =
              selectedAssistant === assistant.id && !activeConversationId;

            return (
              <button
                key={assistant.id}
                onClick={() => startNewChat(assistant.id)}
                className={`w-full rounded-2xl border p-3 text-left ${
                  isActive
                    ? "border-cyan-300/40 bg-cyan-300/10"
                    : "border-slate-800 bg-slate-900/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br ${assistant.accent} text-slate-950`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      {assistant.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {assistant.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="border-t border-slate-800 p-4">
          <button onClick={() => signOut()} className="text-sm text-red-400">
            <LogOut className="inline h-4 w-4 mr-2" />
            Logout
          </button>
        </div>
      </aside>

      <section className="flex flex-1 flex-col">
        <div className="flex-1 overflow-y-auto p-6">
          {messages.map((msg) => (
            <div key={msg.id} className="mb-4">
              {msg.role === "assistant" ? (
                <MarkdownMessage content={msg.content} />
              ) : (
                <p>{msg.content}</p>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="p-4 flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 p-2 rounded bg-slate-900"
            placeholder="Ask OpsPilot..."
          />
          <button className="bg-cyan-500 px-4 rounded">Send</button>
        </form>
      </section>
    </main>
  );
}
