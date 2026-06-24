import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { upsertOAuthUser } from "./lib/db";

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      await upsertOAuthUser({
        email: user.email,
        name: user.name ?? null,
        image: user.image ?? null,
      });
      return true;
    },
    async jwt({ token, user, trigger }) {
      if (user?.email && (trigger === "signIn" || trigger === "signUp")) {
        const dbUser = await upsertOAuthUser({
          email: user.email,
          name: user.name ?? null,
          image: user.image ?? null,
        });
        token.dbId = (dbUser as { id: string }).id;
      }
      return token;
    },
    session({ session, token }) {
      if (token.dbId) {
        session.user.id = token.dbId as string;
      }
      return session;
    },
  },
});
