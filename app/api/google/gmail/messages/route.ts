import { google } from "googleapis";
import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

export async function GET() {
  try {
    // 1. Get logged-in app user
    const user = await getUserFromToken();

    if (!user) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Connect to MongoDB
    await connectDB();

    // 3. Find current user
    const dbUser = await User.findById(user.userId);

    if (!dbUser) {
      return Response.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    // 4. Check Gmail connection
    if (!dbUser.google?.refreshToken) {
      return Response.json(
        { message: "Gmail is not connected" },
        { status: 400 }
      );
    }

    // 5. Create Google OAuth client
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    // 6. Give Google the stored refresh token
    oauth2Client.setCredentials({
      refresh_token: dbUser.google.refreshToken,
    });

    // 7. Create Gmail API client
    const gmail = google.gmail({
      version: "v1",
      auth: oauth2Client,
    });

    // 8. Fetch recent emails
    const response = await gmail.users.messages.list({
      userId: "me",
      maxResults: 10,
    });

    const messages = response.data.messages || [];

    // 9. Get details of each email
    const emails = await Promise.all(
      messages.map(async (message) => {
        if (!message.id) return null;

        const emailResponse = await gmail.users.messages.get({
          userId: "me",
          id: message.id,
          format: "metadata",
          metadataHeaders: [
            "From",
            "To",
            "Subject",
            "Date",
          ],
        });

        const headers =
          emailResponse.data.payload?.headers || [];

        const getHeader = (name: string) =>
          headers.find(
            (header) =>
              header.name?.toLowerCase() ===
              name.toLowerCase()
          )?.value || "";

        return {
          id: message.id,
          threadId: message.threadId,
          from: getHeader("From"),
          to: getHeader("To"),
          subject: getHeader("Subject"),
          date: getHeader("Date"),
          snippet: emailResponse.data.snippet || "",
        };
      })
    );

    return Response.json({
      success: true,
      count: emails.filter(Boolean).length,
      emails: emails.filter(Boolean),
    });
  } catch (error) {
    console.error("Gmail messages error:", error);

    return Response.json(
      { message: "Failed to fetch Gmail messages" },
      { status: 500 }
    );
  }
}