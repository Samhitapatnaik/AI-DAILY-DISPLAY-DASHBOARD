import { google } from "googleapis";
import { getUserFromToken } from "@/app/lib/auth";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  // 1. Check whether the user is logged into our app
  const user = await getUserFromToken();

  if (!user) {
    return new Response("Unauthorized", {
      status: 401,
    });
  }

  // 2. Generate a random state value
  const state = crypto.randomUUID();

  // 3. Store state temporarily in a secure cookie
  const cookieStore = await cookies();

  cookieStore.set("google_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 10 * 60,
    path: "/",
  });

  // 4. Create Google OAuth client
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  // 5. Generate Google permission URL with Gmail + Calendar readonly scopes
  const authUrl = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: [
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/calendar.readonly",
    ],
    prompt: "consent",
    state: state,
  });

  // 6. Redirect user to Google
  return NextResponse.redirect(authUrl);
}