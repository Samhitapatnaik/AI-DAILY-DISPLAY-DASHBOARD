import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

export async function GET() {
  try {
    const user = await getUserFromToken();

    if (!user) {
      return Response.json(
        {
          gmail: { connected: false, email: null },
          calendar: { connected: false, email: null },
          github: { connected: false, username: null },
          notion: { connected: false, workspaceName: null },
        },
        { status: 401 }
      );
    }

    await connectDB();

    const dbUser = await User.findById(user.userId).lean();

    if (!dbUser) {
      return Response.json(
        {
          gmail: { connected: false, email: null },
          calendar: { connected: false, email: null },
          github: { connected: false, username: null },
          notion: { connected: false, workspaceName: null },
        },
        { status: 404 }
      );
    }

    // Gmail status
    const gmailConnected = Boolean(dbUser.google?.email);
    const gmail = {
      connected: gmailConnected,
      email: gmailConnected ? dbUser.google?.email : null,
    };

    // Calendar status
    const calConnected =
      Boolean(dbUser.google?.refreshToken) &&
      (dbUser.google?.calendarConnected ?? true);
    const calendar = {
      connected: calConnected,
      email: calConnected
        ? dbUser.google?.calendarEmail || dbUser.google?.email || null
        : null,
    };

    // GitHub status
    const ghConnected = Boolean(
      dbUser.github?.connected && dbUser.github?.username
    );
    const github = {
      connected: ghConnected,
      username: ghConnected ? dbUser.github?.username : null,
      profileUrl: ghConnected
        ? dbUser.github?.profileUrl || `https://github.com/${dbUser.github?.username}`
        : null,
    };

    // Notion status
    const notionConnected = Boolean(
      dbUser.notion?.connected && dbUser.notion?.accessToken
    );
    const notion = {
      connected: notionConnected,
      workspaceName: notionConnected
        ? dbUser.notion?.workspaceName || "Notion Workspace"
        : null,
      workspaceIcon: notionConnected
        ? dbUser.notion?.workspaceIcon || null
        : null,
    };

    return Response.json({
      gmail,
      calendar,
      github,
      notion,
    });
  } catch (error) {
    console.error("Integrations status error:", error);

    return Response.json(
      {
        gmail: { connected: false, email: null },
        calendar: { connected: false, email: null },
        github: { connected: false, username: null },
        notion: { connected: false, workspaceName: null },
      },
      { status: 500 }
    );
  }
}
