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

    const isConnected =
      Boolean(dbUser.google?.refreshToken) &&
      (dbUser.google?.calendarConnected ?? true);

    if (isConnected) {
      return Response.json({
        connected: true,
        email: dbUser.google?.calendarEmail || dbUser.google?.email,
      });
    }

    return Response.json({
      connected: false,
      email: null,
    });
  } catch (error) {
    console.error("Google calendar status error:", error);

    return Response.json(
      { connected: false },
      { status: 500 }
    );
  }
}
