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

    // Check whether Gmail is connected
    if (dbUser.google?.email) {
      return Response.json({
        connected: true,
        email: dbUser.google.email,
      });
    }

    return Response.json({
      connected: false,
      email: null,
    });
  } catch (error) {
    console.error("Google status error:", error);

    return Response.json(
      { connected: false },
      { status: 500 }
    );
  }
}