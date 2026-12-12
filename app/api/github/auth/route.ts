import { getUserFromToken } from "@/app/lib/auth";
import { NextResponse } from "next/server";
import {
  GITHUB_STATE_COOKIE,
  handleGitHubCallback,
} from "@/app/lib/githubOAuth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  // Guard against OAuth redirect loop when GitHub App callback URL points to /api/github/auth
  if (searchParams.has("code") || searchParams.has("error")) {
    console.warn(
      "GitHub OAuth callback received at /api/github/auth; processing callback directly instead of restarting OAuth."
    );
    return handleGitHubCallback(request);
  }

  if (searchParams.has("state")) {
    return new Response("Invalid OAuth callback request", { status: 400 });
  }

  // 1. Verify user is logged into Compass
  const user = await getUserFromToken();

  if (!user) {
    return new Response("Unauthorized", {
      status: 401,
    });
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return new Response("GITHUB_CLIENT_ID is not configured in .env.local", {
      status: 500,
    });
  }

  // 2. Generate secure CSRF state token
  const state = crypto.randomUUID();

  // 3. Build GitHub authorization URL (read:user user:email are minimum read-only scopes)
  const redirectUri = process.env.GITHUB_REDIRECT_URI || "";
  const params = new URLSearchParams({
    client_id: clientId,
    scope: "read:user user:email",
    state: state,
  });

  if (redirectUri) {
    params.set("redirect_uri", redirectUri);
  }

  const authUrl = `https://github.com/login/oauth/authorize?${params.toString()}`;

  // 4. Attach state cookie directly to the redirect response
  const response = NextResponse.redirect(authUrl);
  response.cookies.set(GITHUB_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 10 * 60,
    path: "/",
  });

  return response;
}
