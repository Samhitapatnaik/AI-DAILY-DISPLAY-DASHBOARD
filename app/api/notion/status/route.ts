import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

export async function GET() {
  try {
    const user = await getUserFromToken();

    if (!user) {
      return Response.json({ connected: false }, { status: 401 });
    }

    await connectDB();

    const dbUser = await User.findById(user.userId);

    if (!dbUser) {
      return Response.json({ connected: false }, { status: 404 });
    }

    if (dbUser.notion?.connected && dbUser.notion?.accessToken) {
      return Response.json({
        connected: true,
        workspaceName: dbUser.notion.workspaceName || "Notion Workspace",
        workspaceIcon: dbUser.notion.workspaceIcon || null,
      });
    }

    return Response.json({
      connected: false,
      workspaceName: null,
    });
  } catch (error) {
    console.error("Notion status error:", error);
    return Response.json({ connected: false }, { status: 500 });
  }
}
