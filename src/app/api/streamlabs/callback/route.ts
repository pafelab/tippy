import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encrypt } from "@/lib/crypto";
import { exchangeCode, getStreamlabsUser } from "@/lib/streamlabs";
import { createLoginToken } from "@/lib/login-token";

const isProd = process.env.NODE_ENV === "production";

function readCookie(req: Request, name: string): string | undefined {
  return req.headers
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`))
    ?.split("=")[1];
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 30) || "streamer"
  );
}

// Finds a free slug derived from `base`, appending -2, -3, ... on collision.
async function uniqueSlug(base: string): Promise<string> {
  let candidate = base;
  let n = 1;
  // eslint-disable-next-line no-await-in-loop
  while (await prisma.streamerProfile.findUnique({ where: { slug: candidate } })) {
    n += 1;
    const suffix = `-${n}`;
    candidate = `${base.slice(0, 30 - suffix.length)}${suffix}`;
  }
  return candidate;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const loginState = readCookie(req, "sl_login_state");
  const connectState = readCookie(req, "sl_oauth_state");

  // --- "Login with Streamlabs" (logged-out visitor) ---
  if (code && state && loginState && state === loginState) {
    let tokens;
    let slUser;
    try {
      tokens = await exchangeCode(code);
      slUser = await getStreamlabsUser(tokens.accessToken);
    } catch {
      const res = NextResponse.redirect(new URL("/login?error=streamlabs", req.url));
      res.cookies.delete("sl_login_state");
      return res;
    }

    const tokenFields = {
      streamlabsAccessToken: encrypt(tokens.accessToken),
      streamlabsRefreshToken: encrypt(tokens.refreshToken),
      streamlabsConnectedAt: new Date(),
    };

    let user = await prisma.user.findUnique({ where: { streamlabsUserId: slUser.id } });
    if (user) {
      // Returning Streamlabs user: refresh the stored donation-alert tokens.
      await prisma.streamerProfile.update({ where: { userId: user.id }, data: tokenFields });
    } else {
      // First time: create the account, profile, and a unique public slug.
      const slug = await uniqueSlug(slugify(slUser.displayName));
      user = await prisma.user.create({
        data: {
          email: `streamlabs_${slUser.id}@users.streamlabs.local`,
          streamlabsUserId: slUser.id,
          profile: {
            create: {
              slug,
              displayName: slUser.displayName,
              ...tokenFields,
            },
          },
        },
      });
    }

    // Hand off to NextAuth via the "streamlabs" Credentials provider. The token
    // lives in an httpOnly cookie that /streamlabs/complete reads server-side.
    const res = NextResponse.redirect(new URL("/streamlabs/complete", req.url));
    res.cookies.delete("sl_login_state");
    res.cookies.set("sl_login_token", createLoginToken(user.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 300,
    });
    return res;
  }

  // --- Connect Streamlabs to an existing, logged-in account ---
  const session = await auth();
  if (!session?.user) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  if (!code || !state || !connectState || state !== connectState) {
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
