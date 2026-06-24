"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/chat/code-block";

export function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="markdown-body prose prose-invert max-w-none text-sm leading-7">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          /* ---------------- PARAGRAPH FIX ---------------- */
          p: ({ children }) => {
            return <p className="my-2 leading-7">{children}</p>;
          },

          /* ---------------- HEADINGS ---------------- */
          h1: ({ children }) => (
            <h1 className="text-xl font-bold mt-4 mb-2">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-lg font-semibold mt-4 mb-2">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-base font-semibold mt-3 mb-2">{children}</h3>
          ),

          /* ---------------- LISTS ---------------- */
          ul: ({ children }) => (
            <ul className="list-disc pl-5 my-2">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 my-2">{children}</ol>
          ),
          li: ({ children }) => <li className="my-1">{children}</li>,

          /* ---------------- INLINE & BLOCK CODE ---------------- */
          code({ inline, className, children }: any) {
            const match = /language-(\w+)/.exec(className ?? "");
            const language = match?.[1] ?? "text";

            const code = String(children).replace(/\n$/, "");

            /* INLINE CODE */
            if (inline) {
              return (
                <code className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-cyan-300">
                  {children}
                </code>
              );
            }

            /* BLOCK CODE (IMPORTANT FIX) */
            return (
              <div className="not-prose my-4">
                <CodeBlock code={code} language={language} />
              </div>
            );
          },

          /* ---------------- REMOVE DEFAULT PRE WRAPPING ---------------- */
          pre: ({ children }) => {
            // CRITICAL: prevent <pre><code> double wrapping issues
            return <>{children}</>;
          },

          /* ---------------- LINKS ---------------- */
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 underline hover:text-cyan-300"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
