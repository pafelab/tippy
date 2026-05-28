import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encrypt } from "@/lib/crypto";
import { exchangeCode } from "@/lib/streamlabs";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = req.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith("sl_oauth_state="))
    ?.split("=")[1];

  if (!code || !state || !cookieState || state !== cookieState) {
    return NextResponse.redirect(new URL("/dashboard/settings?streamlabs=error", req.url));
  }

  let tokens;
  try {
    tokens = await exchangeCode(code);
  } catch {
    return NextResponse.redirect(new URL("/dashboard/settings?streamlabs=error", req.url));
  }

  await prisma.streamerProfile.update({
    where: { userId: session.user.id },
    data: {
      streamlabsAccessToken: encrypt(tokens.accessToken),
      streamlabsRefreshToken: encrypt(tokens.refreshToken),
      streamlabsConnectedAt: new Date(),
    },
  });

  const res = NextResponse.redirect(new URL("/dashboard/settings?streamlabs=connected", req.url));
  res.cookies.delete("sl_oauth_state");
  return res;
}
