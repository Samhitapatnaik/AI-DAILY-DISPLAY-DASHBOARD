import { google } from "googleapis";
import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

export async function POST() {
  try {
    const user = await getUserFromToken();

    if (!user) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const dbUser = await User.findById(user.userId);

    if (!dbUser) {
      return Response.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    const currentRefreshToken = dbUser.google?.refreshToken;
    const isGmailActive = Boolean(dbUser.google?.email);

    if (dbUser.google) {
      dbUser.google.calendarConnected = false;
      dbUser.google.calendarEmail = undefined;

      // If Gmail is not active, revoke the token with Google and clear google object completely
      if (!isGmailActive && currentRefreshToken) {
        try {
          const oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            process.env.GOOGLE_REDIRECT_URI
          );
          await oauth2Client.revokeToken(currentRefreshToken);
        } catch (revokeError) {
          console.warn("Failed to revoke token with Google servers on calendar disconnect:", revokeError);
        }

        dbUser.google = undefined;
      }

      await dbUser.save();
    }

    return Response.json({
      success: true,
      message: "Google Calendar disconnected successfully",
    });
  } catch (error) {
    console.error("Google Calendar disconnect error:", error);

    return Response.json(
      { message: "Failed to disconnect Google Calendar" },
      { status: 500 }
    );
  }
}
