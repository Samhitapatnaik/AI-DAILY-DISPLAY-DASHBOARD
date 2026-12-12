export const dynamic = "force-dynamic";
import { google } from "googleapis";
import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

export async function GET() {
  try {
    const user = await getUserFromToken();

    if (!user) {
      return Response.json(
        { message: "Unauthorized", events: [] },
        { status: 401 }
      );
    }

    await connectDB();

    const dbUser = await User.findById(user.userId);

    if (!dbUser) {
      return Response.json(
        { message: "User not found", events: [] },
        { status: 404 }
      );
    }

    if (!dbUser.google?.refreshToken) {
      return Response.json(
        { message: "Google account not connected", events: [] },
        { status: 400 }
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

    const calendar = google.calendar({
      version: "v3",
      auth: oauth2Client,
    });

    // Start from beginning of today
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Fetch next 7 days of events
    const endWindow = new Date(startOfToday);
    endWindow.setDate(endWindow.getDate() + 7);

    const response = await calendar.events.list({
      calendarId: "primary",
      timeMin: startOfToday.toISOString(),
      timeMax: endWindow.toISOString(),
      singleEvents: true,
      orderBy: "startTime",
      maxResults: 20,
    });

    const rawEvents = response.data.items || [];

    const events = rawEvents.map((evt) => {
      const start = evt.start?.dateTime || evt.start?.date;
      const end = evt.end?.dateTime || evt.end?.date;

      return {
        id: evt.id,
        summary: evt.summary || "(No Title)",
        description: evt.description || "",
        location: evt.location || "",
        start,
        end,
        htmlLink: evt.htmlLink || "",
        isAllDay: !evt.start?.dateTime,
      };
    });

    return Response.json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error: any) {
    console.error("Google Calendar events error:", error);

    const status = error?.code || error?.status || 500;
    return Response.json(
      {
        message: error?.message || "Failed to fetch calendar events",
        events: [],
      },
      { status: typeof status === "number" && status >= 400 && status < 600 ? status : 500 }
    );
  }
}
