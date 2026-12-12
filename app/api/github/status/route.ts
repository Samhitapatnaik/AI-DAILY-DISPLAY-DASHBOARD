import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

export async function GET() {
  try {
    const user = await getUserFromToken();

    if (!user) {
      return Response.json(
        { connected: false },
        { status: 401 }
      );
    }

    await connectDB();

    const dbUser = await User.findById(user.userId);

    if (!dbUser) {
      return Response.json(
        { connected: false },
        { status: 404 }
      );
    }

    if (dbUser.github?.connected && dbUser.github?.username) {
      return Response.json({
        connected: true,
        username: dbUser.github.username,
        profileUrl: dbUser.github.profileUrl || `https://github.com/${dbUser.github.username}`,
      });
    }

    return Response.json({
      connected: false,
      username: null,
    });
  } catch (error) {
    console.error("GitHub status error:", error);

    return Response.json(
      { connected: false },
      { status: 500 }
    );
  }
}
