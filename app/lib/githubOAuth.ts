import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

export const GITHUB_STATE_COOKIE = "github_oauth_state";

// Prevent duplicate token exchange if a callback code is replayed concurrently or twice
const PROCESSED_CODE_TTL_MS = 2 * 60 * 1000;
const processedCodes = new Map<string, number>();

function cleanupProcessedCodes(now: number) {
  processedCodes.forEach((expiresAt, code) => {
    if (expiresAt <= now) {
      processedCodes.delete(code);
    }
  });
}

function redirectWithStateCleared(url: URL) {
  const response = NextResponse.redirect(url);
  response.cookies.delete(GITHUB_STATE_COOKIE);
  return response;
}

export async function handleGitHubCallback(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const errorParam = searchParams.get("error");

    if (errorParam) {
      console.warn("GitHub OAuth access denied or error:", errorParam);
      return redirectWithStateCleared(
        new URL("/integrations?error=github_denied", request.url)
      );
    }

    if (!code || !state) {
      return new Response("Code or state missing", { status: 400 });
    }

    // 1. Validate state cookie (CSRF check)
    const cookieStore = await cookies();
    const savedState = cookieStore.get(GITHUB_STATE_COOKIE)?.value;

    if (!savedState || state !== savedState) {
      return new Response("Invalid OAuth state", { status: 400 });
    }

    // Clear cookie immediately so this state cannot be reused
    cookieStore.delete(GITHUB_STATE_COOKIE);

    // 2. Identify authenticated Compass user
    const user = await getUserFromToken();
    const userId = String((user as any)?.userId || "");
    if (!user || !userId) {
      return new Response("Unauthorized", { status: 401 });
    }

    // 3. Ensure each authorization code is exchanged only once
    const now = Date.now();
    cleanupProcessedCodes(now);
    if (processedCodes.has(code)) {
      console.warn("Duplicate GitHub OAuth callback ignored for already-processed code.");
      return redirectWithStateCleared(
        new URL("/integrations?github=connected", request.url)
      );
    }
    processedCodes.set(code, now + PROCESSED_CODE_TTL_MS);

    // 4. Exchange code for GitHub access token
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    const redirectUri = process.env.GITHUB_REDIRECT_URI;

    if (!clientId || !clientSecret) {
      return new Response("GitHub credentials not configured", { status: 500 });
    }

    const tokenBody: Record<string, string> = {
      client_id: clientId,
      client_secret: clientSecret,
      code,
    };
    if (redirectUri) {
      tokenBody.redirect_uri = redirectUri;
    }

    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(tokenBody),
    });

    const tokenData = await tokenResponse.json();

    if (tokenData.error || !tokenData.access_token) {
      console.error(
        "GitHub token exchange error:",
        tokenData.error_description || tokenData.error
      );
      return redirectWithStateCleared(
        new URL("/integrations?error=github_token_failed", request.url)
      );
    }

    const accessToken = tokenData.access_token;

    // 5. Fetch GitHub user profile
    const profileResponse = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "User-Agent": "Compass.ai-Dashboard",
      },
    });

    if (!profileResponse.ok) {
      console.error("Failed to fetch GitHub user profile");
      return redirectWithStateCleared(
        new URL("/integrations?error=github_profile_failed", request.url)
      );
    }

    const githubUser = await profileResponse.json();
    if (!githubUser?.login) {
      console.error("GitHub user profile missing login username");
      return redirectWithStateCleared(
        new URL("/integrations?error=github_profile_failed", request.url)
      );
    }

    // 6. Store GitHub account securely on authenticated user
    await connectDB();
    const dbUser = await User.findById(userId);

    if (!dbUser) {
      return new Response("User not found", { status: 404 });
    }

    dbUser.github = {
      username: githubUser.login,
      accessToken: accessToken,
      connected: true,
      profileUrl: githubUser.html_url || `https://github.com/${githubUser.login}`,
    };

    await dbUser.save();

    return redirectWithStateCleared(
      new URL("/integrations?github=connected", request.url)
    );
  } catch (error) {
    console.error("GitHub OAuth callback error:", error);
    return redirectWithStateCleared(
      new URL("/integrations?error=github_server_error", request.url)
    );
  }
}
