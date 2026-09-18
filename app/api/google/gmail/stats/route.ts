export const dynamic = "force-dynamic";
import { google } from "googleapis";
import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

export async function GET() {
  try {
    // Get logged-in app user from JWT
    const user = await getUserFromToken();

    if (!user) {
      return Response.json(
        { connected: false },
        { status: 401 }
      );
    }

    // Connect to MongoDB
    await connectDB();

    // Find the logged-in user
    const dbUser = await User.findById(user.userId);

    if (!dbUser) {
      return Response.json(
        { connected: false },
        { status: 404 }
      );
    }
//"Does this user have a Gmail refresh token?"
    if(!dbUser.google?.refreshToken){
      return Response.json(
        {message : "Gmail is not Connected"},
        {status : 400}
      );
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

      oauth2Client.setCredentials({
      refresh_token: dbUser.google.refreshToken,
    });

     // 7. Create Gmail API client
    const gmail = google.gmail({
      version: "v1",
      auth: oauth2Client,
    });

const now = new Date();

const istDate = now.toLocaleDateString("en-CA", {
  timeZone: "Asia/Kolkata",
});

const startOfToday = new Date(`${istDate}T00:00:00+05:30`);

const startOfTomorrow = new Date(startOfToday);
startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

const startTimestamp = Math.floor(startOfToday.getTime() / 1000);
const tomorrowTimestamp = Math.floor(startOfTomorrow.getTime() / 1000);

       // 9. Search for emails received today
    const response = await gmail.users.messages.list({
      userId: "me",
    q: `after:${startTimestamp} before:${tomorrowTimestamp} -from:me`,
      maxResults : 100,
    });

      const messages = response.data.messages || [];

          return Response.json({
      success: true,
      count: messages.length,
    });
   
  } catch (error) {
    console.error("Gmail status error:", error);

    return Response.json(
      { message: "Failed to fetch Gmail stats" },
      { status: 500 }
    );
  }
}