import type { Metadata } from "next";
import { SessionAuthProvider } from "@/components/providers/session-auth-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpsPilot | AI DevOps Assistant",
  description: "AI-powered Terraform, Kubernetes, Dockerfile, and CI/CD assistant for DevOps workflows.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-ops-bg font-sans antialiased">
        <SessionAuthProvider>{children}</SessionAuthProvider>
      </body>
    </html>
  );
}
