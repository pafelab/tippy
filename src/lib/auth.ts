import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/lib/auth.config";
import { prisma } from "@/lib/prisma";
import { verifyLoginToken } from "@/lib/login-token";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
        // No passwordHash => account was created via Streamlabs; reject password login.
        if (!user || !user.passwordHash) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, email: user.email };
      },
    }),
    // "Login with Streamlabs": the OAuth callback (api/streamlabs/callback) mints a
    // short-lived signed token for the resolved user; we verify it here to start a
    // session. No password is involved.
    Credentials({
      id: "streamlabs",
      name: "Streamlabs",
      credentials: {
        token: { label: "Login token", type: "text" },
      },
      authorize: async (credentials) => {
        const token = credentials?.token as string | undefined;
        if (!token) return null;

        const payload = verifyLoginToken(token);
        if (!payload) return null;

        const user = await prisma.user.findUnique({ where: { id: payload.userId } });
        if (!user) return null;

        return { id: user.id, email: user.email };
      },
    }),
  ],
});
