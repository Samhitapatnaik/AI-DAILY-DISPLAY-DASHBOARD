import { google } from "googleapis";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

function createGoogleOAuthClient(refreshToken: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials({
    refresh_token: refreshToken,
  });

  return oauth2Client;
}

function getTodayWindowIST() {
  const now = new Date();
  const istDate = now.toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  const startOfToday = new Date(`${istDate}T00:00:00+05:30`);
  const startOfTomorrow = new Date(startOfToday);
  startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

  return {
    istDate,
    startTimestamp: Math.floor(startOfToday.getTime() / 1000),
    tomorrowTimestamp: Math.floor(startOfTomorrow.getTime() / 1000),
  };
}

function formatGoogleApiError(error: any, serviceName: "Gmail" | "Google Calendar"): string {
  const rawMessage = String(
    error?.response?.data?.error_description ||
      error?.response?.data?.error ||
      error?.message ||
      ""
  );
  const status = error?.code ?? error?.status ?? error?.response?.status;
  const lower = rawMessage.toLowerCase();

  if (lower.includes("invalid_grant") || status === 401) {
    return `Your ${serviceName} authorization has expired or been revoked. Please reconnect your Google account on the Integrations page.`;
  }

  if (
    status === 403 ||
    lower.includes("insufficient") ||
    lower.includes("permission") ||
    lower.includes("scope")
  ) {
    return `${serviceName} permission is missing or insufficient. Please reconnect your Google account on the Integrations page and grant the required read permissions.`;
  }

  return `Unable to reach ${serviceName}: ${rawMessage || "Unexpected API error"}`;
}

export async function getTodayEmailStatsForUser(userId: string) {
  await connectDB();

  const dbUser = await User.findById(userId)
    .select("google.email google.refreshToken")
    .lean();

  if (!dbUser) {
    return {
      connected: false,
      error: true,
      reason: "User account not found.",
    };
  }

  if (!dbUser.google?.email || !dbUser.google?.refreshToken) {
    return {
      connected: false,
      error: false,
      reason:
        "Gmail is not connected for this account. Connect Gmail on the Integrations page to check your emails.",
    };
  }

  try {
    const oauth2Client = createGoogleOAuthClient(dbUser.google.refreshToken);
    const gmail = google.gmail({ version: "v1", auth: oauth2Client });

    const { istDate, startTimestamp, tomorrowTimestamp } = getTodayWindowIST();
    const baseQuery = `after:${startTimestamp} before:${tomorrowTimestamp} -from:me`;

    const [allRes, unreadRes] = await Promise.all([
      gmail.users.messages.list({
        userId: "me",
        q: baseQuery,
        maxResults: 100,
      }),
      gmail.users.messages.list({
        userId: "me",
        q: `${baseQuery} is:unread`,
        maxResults: 100,
      }),
    ]);

    const allMessages = allRes.data.messages || [];
    const unreadMessages = unreadRes.data.messages || [];

    return {
      connected: true,
      email: dbUser.google.email,
      date: istDate,
      timezone: "Asia/Kolkata",
      count: allMessages.length,
      unreadCount: unreadMessages.length,
      hasMoreThan100: Boolean(allRes.data.nextPageToken),
    };
  } catch (error: any) {
    console.error("Agent Gmail stats error:", error?.message || error);
    return {
      connected: false,
      error: true,
      reason: formatGoogleApiError(error, "Gmail"),
    };
  }
}

export interface RecentEmailsOptions {
  limit?: number;
  unreadOnly?: boolean;
  todayOnly?: boolean;
  query?: string;
}

export async function getRecentEmailsForUser(
  userId: string,
  options: RecentEmailsOptions = {}
) {
  await connectDB();

  const dbUser = await User.findById(userId)
    .select("google.email google.refreshToken")
    .lean();

  if (!dbUser) {
    return {
      connected: false,
      error: true,
      reason: "User account not found.",
      emails: [],
    };
  }

  if (!dbUser.google?.email || !dbUser.google?.refreshToken) {
    return {
      connected: false,
      error: false,
      reason:
        "Gmail is not connected for this account. Connect Gmail on the Integrations page to read recent emails.",
      emails: [],
    };
  }

  try {
    const oauth2Client = createGoogleOAuthClient(dbUser.google.refreshToken);
    const gmail = google.gmail({ version: "v1", auth: oauth2Client });

    const rawLimit = Number(options.limit);
    const limit = Number.isFinite(rawLimit)
      ? Math.min(Math.max(Math.floor(rawLimit), 1), 15)
      : 10;

    const queryParts: string[] = [];

    if (options.todayOnly) {
      const { startTimestamp, tomorrowTimestamp } = getTodayWindowIST();
      queryParts.push(`after:${startTimestamp} before:${tomorrowTimestamp} -from:me`);
    }

    if (options.unreadOnly) {
      queryParts.push("is:unread");
    }

    if (typeof options.query === "string" && options.query.trim()) {
      queryParts.push(options.query.trim().slice(0, 100));
    }

    const q = queryParts.join(" ").trim();

    const listResponse = await gmail.users.messages.list({
      userId: "me",
      maxResults: limit,
      ...(q ? { q } : {}),
    });

    const messages = listResponse.data.messages || [];

    const emails = await Promise.all(
      messages.map(async (message) => {
        if (!message.id) return null;

        const emailResponse = await gmail.users.messages.get({
          userId: "me",
          id: message.id,
          format: "metadata",
          metadataHeaders: ["From", "Subject", "Date"],
        });

        const headers = emailResponse.data.payload?.headers || [];
        const getHeader = (name: string) =>
          headers.find(
            (header) => header.name?.toLowerCase() === name.toLowerCase()
          )?.value || "";

        const labelIds = emailResponse.data.labelIds || [];
        const snippet = (emailResponse.data.snippet || "").trim().slice(0, 280);

        return {
          id: message.id,
          from: getHeader("From"),
          subject: getHeader("Subject") || "(No Subject)",
          date: getHeader("Date"),
          snippet,
          unread: labelIds.includes("UNREAD"),
        };
      })
    );

    const validEmails = emails.filter(Boolean);

    return {
      connected: true,
      email: dbUser.google.email,
      count: validEmails.length,
      emails: validEmails,
    };
  } catch (error: any) {
    console.error("Agent Gmail messages error:", error?.message || error);
    return {
      connected: false,
      error: true,
      reason: formatGoogleApiError(error, "Gmail"),
      emails: [],
    };
  }
}

export async function getCalendarEventsForUser(userId: string) {
  await connectDB();

  const dbUser = await User.findById(userId)
    .select("google.email google.calendarEmail google.calendarConnected google.refreshToken")
    .lean();

  if (!dbUser) {
    return {
      connected: false,
      error: true,
      reason: "User account not found.",
      events: [],
    };
  }

  const isCalendarConnected =
    Boolean(dbUser.google?.refreshToken) &&
    (dbUser.google?.calendarConnected ?? true);

  if (!isCalendarConnected || !dbUser.google?.refreshToken) {
    return {
      connected: false,
      error: false,
      reason: "Google Calendar is not connected for this account.",
      events: [],
    };
  }

  try {
    const oauth2Client = createGoogleOAuthClient(dbUser.google.refreshToken);
    const calendar = google.calendar({ version: "v3", auth: oauth2Client });

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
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
    const todayStr = now.toISOString().split("T")[0];

    const events = rawEvents.map((evt) => {
      const start = evt.start?.dateTime || evt.start?.date || "";
      const end = evt.end?.dateTime || evt.end?.date || "";

      return {
        summary: evt.summary || "(No Title)",
        start,
        end,
        location: evt.location || "",
        isAllDay: !evt.start?.dateTime,
        isToday: start.startsWith(todayStr),
      };
    });

    return {
      connected: true,
      email: dbUser.google.calendarEmail || dbUser.google.email || "",
      count: events.length,
      todayCount: events.filter((e) => e.isToday).length,
      events,
    };
  } catch (error: any) {
    console.error("Agent Calendar events error:", error?.message || error);
    return {
      connected: false,
      error: true,
      reason: formatGoogleApiError(error, "Google Calendar"),
      events: [],
    };
  }
}
