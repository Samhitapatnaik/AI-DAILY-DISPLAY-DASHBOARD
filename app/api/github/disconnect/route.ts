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

    // Clear GitHub connection details
    dbUser.github = undefined;
    await dbUser.save();

    return Response.json({
      success: true,
      message: "GitHub disconnected successfully",
    });
  } catch (error) {
    console.error("GitHub disconnect error:", error);

    return Response.json(
      { message: "Failed to disconnect GitHub" },
      { status: 500 }
    );
  }
}
