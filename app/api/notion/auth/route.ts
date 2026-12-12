import { getUserFromToken } from "@/app/lib/auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  const user = await getUserFromToken();

  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const clientId = process.env.NOTION_CLIENT_ID;
  if (!clientId) {
    return new Response("NOTION_CLIENT_ID is not configured in .env.local", {
      status: 500,
    });
  }

  // 1. Generate CSRF state
  const state = crypto.randomUUID();
  const cookieStore = await cookies();

  cookieStore.set("notion_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 10 * 60,
    path: "/",
  });

  const redirectUri = process.env.NOTION_REDIRECT_URI || "";

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    owner: "user",
    state: state,
  });

  if (redirectUri) {
    params.set("redirect_uri", redirectUri);
  }

  const authUrl = `https://api.notion.com/v1/oauth/authorize?${params.toString()}`;

  return NextResponse.redirect(authUrl);
}
