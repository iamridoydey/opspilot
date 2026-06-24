"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import {
  FaArrowRight,
  FaRobot,
  FaBoxes,
  FaBox,
  FaGitAlt,
  FaGithub,
  FaShieldAlt,
  FaTerminal,
} from "react-icons/fa";
import { assistants } from "@/lib/assistants";

export function LandingPage({ isAuthenticated }: { isAuthenticated: boolean }) {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(34,211,238,0.16),transparent_34%),radial-gradient(circle_at_top_right,rgba(167,139,250,0.15),transparent_28%),#050816] text-slate-100">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 shadow-glow">
            <FaRobot className="h-5 w-5 text-cyan-300" />
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight">OpsPilot</p>
            <p className="text-xs text-slate-400">AI DevOps Assistant</p>
          </div>
        </Link>

        {isAuthenticated ? (
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-100 transition hover:bg-cyan-300/20"
          >
            Open Dashboard
            <FaArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <button
            onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
            className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950/70 px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-cyan-300/50 hover:text-cyan-100"
          >
            <FaGithub className="h-4 w-4" />
            Sign in with GitHub
          </button>
        )}
      </nav>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 pb-24 pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pt-24">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-sm text-cyan-100">
            <FaShieldAlt className="h-4 w-4" />
            Generate safer DevOps config faster
          </div>

          <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-white md:text-7xl">
            Your AI copilot for infrastructure, containers, and pipelines.
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            OpsPilot helps DevOps learners and engineers generate Terraform,
            Kubernetes manifests, optimized Dockerfiles, and GitHub Actions
            workflows from plain English prompts.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-300 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
              >
                Launch OpsPilot
                <FaArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-300 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200"
              >
                <FaGithub className="h-4 w-4" />
                Start free with GitHub
              </button>
            )}

            <a
              href="#assistants"
              className="inline-flex items-center justify-center rounded-full border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/50 hover:text-cyan-100"
            >
              View assistants
            </a>
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-800 bg-slate-950/80 p-4 shadow-2xl shadow-cyan-950/30 backdrop-blur">
          <div className="rounded-[1.5rem] border border-slate-800 bg-[#080c18] p-4">
            <div className="mb-4 flex items-center gap-2 border-b border-slate-800 pb-4">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-yellow-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
              <span className="ml-3 text-xs text-slate-500">
                opspilot.dev/chat
              </span>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                <p className="text-sm text-slate-400">User</p>
                <p className="mt-2 text-sm text-slate-100">
                  Create a GitHub Actions pipeline for a Next.js app with lint,
                  build, cache, and Vercel deploy.
                </p>
              </div>
              <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 p-4">
                <p className="text-sm text-cyan-200">OpsPilot</p>
                <pre className="mt-3 overflow-hidden rounded-xl bg-slate-950 p-4 text-xs leading-6 text-slate-200">
                  {`name: CI/CD\non:\n  push:\n    branches: [main]\npermissions:\n  contents: read\njobs:\n  build:\n    runs-on: ubuntu-latest`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="assistants" className="mx-auto max-w-7xl px-6 pb-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
              Assistants
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-white">
              Four focused DevOps workflows
            </h2>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {assistants.map((assistant) => (
            <div
              key={assistant.id}
              className="rounded-3xl border border-slate-800 bg-slate-950/70 p-5 transition hover:border-cyan-300/40 hover:bg-slate-900/70"
            >
              <div
                className={`mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br ${assistant.accent} text-slate-950`}
              >
                {assistant.id === "terraform" && (
                  <FaBoxes className="h-6 w-6" />
                )}
                {assistant.id === "kubernetes" && <FaBox className="h-6 w-6" />}
                {assistant.id === "dockerfile" && (
                  <FaTerminal className="h-6 w-6" />
                )}
                {assistant.id === "cicd" && <FaGitAlt className="h-6 w-6" />}
              </div>
              <h3 className="font-semibold text-white">{assistant.name}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {assistant.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
