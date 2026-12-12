import { google } from "googleapis";
import { cookies } from "next/headers";
import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import { NextResponse } from "next/server";
import User from "@/app/models/user";

export async function GET(request: Request) {
  // 1. Get code and state from Google's callback URL
  const { searchParams } = new URL(request.url);

  const code = searchParams.get("code");
  const state = searchParams.get("state");

  // 2. Check authorization code
  if (!code) {
    return new Response("Authorization code missing", {
      status: 400,
    });
  }

  // 3. Check state
  if (!state) {
    return new Response("State missing", {
      status: 400,
    });
  }

  // 4. Get our saved state from cookie
  const cookieStore = await cookies();

  const savedState = cookieStore.get(
    "google_oauth_state"
  )?.value;

  // 5. Compare Google state with our saved state
  if (!savedState || state !== savedState) {
    return new Response("Invalid OAuth state", {
      status: 400,
    });
  }

  // 6. Identify our logged-in user using JWT
  const user = await getUserFromToken();

  if (!user) {
    return new Response("Unauthorized", {
      status: 401,
    });
  }

  // 7. Create Google OAuth client
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  // 8. Exchange authorization code for Google tokens
  const { tokens } = await oauth2Client.getToken(code);

  // 9. Give tokens to OAuth client
  oauth2Client.setCredentials(tokens);

  // 10. Create Gmail API client
  const gmail = google.gmail({
    version: "v1",
    auth: oauth2Client,
  });

  // 11. Get the connected Gmail account
  const profile = await gmail.users.getProfile({
    userId: "me",
  });

  const googleEmail = profile.data.emailAddress;

  // 12. Connect to MongoDB
  await connectDB();

  // 13. Find our logged-in user
  const dbUser = await User.findById(user.userId);

  if (!dbUser) {
    return new Response("User not found", {
      status: 404,
    });
  }

  // 14. Store Google account details under our user
  // Preserve existing refreshToken if not returned in current grant
  const refreshTokenToSave = tokens.refresh_token || dbUser.google?.refreshToken;

  dbUser.google = {
    email: googleEmail,
    refreshToken: refreshTokenToSave,
    calendarConnected: true,
    calendarEmail: googleEmail,
  };

  await dbUser.save();

  // 15. Remove OAuth state cookie
  cookieStore.delete("google_oauth_state");

  // 16. Success
  return NextResponse.redirect(
    new URL("/integrations?google=connected", request.url)
  );
}