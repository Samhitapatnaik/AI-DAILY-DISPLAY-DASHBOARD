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

    // If Google Calendar is still considered connected, we only disable Gmail access flags.
    // If Calendar is not connected (or no flags are left), we fully revoke the Google OAuth grant.
    const isCalendarActive = Boolean(dbUser.google?.calendarConnected);

    if (isCalendarActive) {
      // Keep Google credentials intact for Calendar, but remove Gmail specific email/association
      dbUser.google.email = undefined;
      await dbUser.save();

      return Response.json({
        success: true,
        message: "Gmail disconnected; Calendar credentials preserved.",
      });
    }

    // Both Gmail and Calendar disconnected or no remaining services -> Revoke Google OAuth token
    if (currentRefreshToken) {
      try {
        const oauth2Client = new google.auth.OAuth2(
          process.env.GOOGLE_CLIENT_ID,
          process.env.GOOGLE_CLIENT_SECRET,
          process.env.GOOGLE_REDIRECT_URI
        );

        // Attempt revocation with Google
        await oauth2Client.revokeToken(currentRefreshToken);
      } catch (revokeError) {
        // Gracefully log revocation error without failing the disconnection in our app
        console.warn("Failed to revoke token with Google servers (may already be revoked):", revokeError);
      }
    }

    // Clear Google credentials from this user's record
    dbUser.google = undefined;
    await dbUser.save();

    return Response.json({
      success: true,
      message: "Gmail disconnected and Google authorization revoked successfully",
    });
  } catch (error) {
    console.error("Google disconnect error:", error);

    return Response.json(
      { message: "Failed to disconnect Gmail" },
      { status: 500 }
    );
  }
}
