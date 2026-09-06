import { getUserFromToken } from "@/app/lib/auth";

export async function GET() {
  const user = await getUserFromToken();

  if (!user) {
    return Response.json(
      { message: "Unauthorized" },
      { status: 401 }
    );
  }

  return Response.json(
    {
      message: "You are authenticated",
      user,
    },
    { status: 200 }
  );
}