import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { getAuthorizeUrl, streamlabsConfigured } from "@/lib/streamlabs";

// Must run per-request: it mints a fresh CSRF state and sets a cookie. Without
// this Next would statically cache the redirect (and the state) at build time.
export const dynamic = "force-dynamic";

// Entry point for "Login with Streamlabs". Unlike /api/streamlabs/connect this
// does NOT require a session — it starts an OAuth flow for a logged-out visitor.
// The shared callback (/api/streamlabs/callback) distinguishes this login flow
// from the connect flow by the sl_login_state cookie set here.
export async function GET(req: Request) {
  if (!streamlabsConfigured()) {
    return NextResponse.redirect(new URL("/login?error=streamlabs_unconfigured", req.url));
  }

  const state = randomBytes(16).toString("hex");
  const res = NextResponse.redirect(getAuthorizeUrl(state));
  res.cookies.set("sl_login_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return res;
}
