# OpsPilot

OpsPilot is a simple full-stack AI-powered DevOps assistant built with Next.js, GitHub OAuth, Neon PostgreSQL, and Anthropic Claude.

## Features

- Dark DevOps-style landing page
- GitHub login with NextAuth.js
- Dashboard with four assistant modes:
  - Terraform Generator
  - Kubernetes Manifest Generator
  - Dockerfile Optimizer
  - CI/CD Pipeline Generator
- Streaming AI responses through the Vercel AI SDK
- Markdown rendering with syntax-highlighted code blocks
- Copy button on generated code blocks
- Neon PostgreSQL conversation history per authenticated user

## Tech Stack

- Frontend: Next.js 16.2, TypeScript, Tailwind CSS
- Backend: Next.js App Router route handlers
- Database: Neon PostgreSQL
- Auth: NextAuth.js with GitHub OAuth
- AI: Anthropic Claude through Vercel AI SDK
- Deployment: Vercel

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment file

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in the values:

```env
DATABASE_URL="postgresql://..."
AUTH_SECRET="generate-a-secure-random-string"
AUTH_GITHUB_ID="your-github-oauth-client-id"
AUTH_GITHUB_SECRET="your-github-oauth-client-secret"
ANTHROPIC_API_KEY="your-anthropic-api-key"
ANTHROPIC_MODEL="claude-sonnet-4-6"
NEXTAUTH_URL="http://localhost:3000"
```

For `AUTH_SECRET`, generate a value:

```bash
openssl rand -base64 32
```

### 3. Create the database schema

```bash
npm run db:setup
```

This creates:

- `users`
- `conversations`
- `messages`

### 4. Run locally

```bash
npm run dev
```

Open `http://localhost:3000`.

## GitHub OAuth Setup

Create a GitHub OAuth app and set:

- Homepage URL: `http://localhost:3000`
- Authorization callback URL: `http://localhost:3000/api/auth/callback/github`

For production on Vercel, update the callback URL to:

```text
https://your-vercel-domain.vercel.app/api/auth/callback/github
```

## Vercel Deployment

1. Push this project to GitHub.
2. Import the repo in Vercel.
3. Add all environment variables from `.env.example`.
4. Set `NEXTAUTH_URL` to your Vercel domain.
5. Deploy.

## Notes

- This project intentionally has no pricing, payment, export, templates, or settings feature.
- The Anthropic model is configurable through `ANTHROPIC_MODEL` so you can change it if your Anthropic account uses a different available model ID.
- The app stores only basic user profile fields and chat history needed for the showcase.
