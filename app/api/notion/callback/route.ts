import { cookies } from "next/headers";
import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import { NextResponse } from "next/server";
import User from "@/app/models/user";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const errorParam = searchParams.get("error");

    if (errorParam) {
      console.warn("Notion OAuth error or denied:", errorParam);
      return NextResponse.redirect(
        new URL("/integrations?error=notion_denied", request.url)
      );
    }

    if (!code || !state) {
      return new Response("Code or state missing", { status: 400 });
    }

    // 1. Validate state cookie
    const cookieStore = await cookies();
    const savedState = cookieStore.get("notion_oauth_state")?.value;

    if (!savedState || state !== savedState) {
      return new Response("Invalid OAuth state", { status: 400 });
    }

    // 2. Identify authenticated Compass user
    const user = await getUserFromToken();
    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    // 3. Exchange authorization code for Notion access token
    const clientId = process.env.NOTION_CLIENT_ID;
    const clientSecret = process.env.NOTION_CLIENT_SECRET;
    const redirectUri = process.env.NOTION_REDIRECT_URI || "";

    if (!clientId || !clientSecret) {
      return new Response("Notion credentials not configured", { status: 500 });
    }

    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

    const tokenResponse = await fetch("https://api.notion.com/v1/oauth/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri || undefined,
      }),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error("Notion token exchange failed:", tokenData.error || tokenData);
      return NextResponse.redirect(
        new URL("/integrations?error=notion_token_failed", request.url)
      );
    }

    // 4. Save Notion connection to authenticated user
    await connectDB();
    const dbUser = await User.findById(user.userId);

    if (!dbUser) {
      return new Response("User not found", { status: 404 });
    }

    dbUser.notion = {
      workspaceName: tokenData.workspace_name || "Notion Workspace",
      workspaceIcon: tokenData.workspace_icon || "",
      botId: tokenData.bot_id || "",
      accessToken: tokenData.access_token,
      connected: true,
    };

    await dbUser.save();

    cookieStore.delete("notion_oauth_state");

    return NextResponse.redirect(
      new URL("/integrations?notion=connected", request.url)
    );
  } catch (error) {
    console.error("Notion callback error:", error);
    return NextResponse.redirect(
      new URL("/integrations?error=notion_server_error", request.url)
    );
  }
}
