import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";

export async function GET() {
  const tokenUser = await getUserFromToken();

  if (!tokenUser) {
    return Response.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const dbUser = await User.findById(tokenUser.userId).select("-password");

    if (!dbUser) {
      return Response.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return Response.json(
      {
        message: "You are authenticated",
        user: {
          id: dbUser._id,
          name: dbUser.name,
          gmail: dbUser.gmail,
          googleConnected: !!dbUser.google?.refreshToken,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Profile fetch error:", error);
    return Response.json(
      { message: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}