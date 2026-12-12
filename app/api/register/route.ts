import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";
import bcrypt from "bcryptjs";

// Simple email format check
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, gmail, password } = body;

    // --- Server-side validation ---
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return Response.json(
        { message: "Name must be at least 2 characters." },
        { status: 400 }
      );
    }

    if (!gmail || !isValidEmail(gmail)) {
      return Response.json(
        { message: "A valid email address is required." },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string" || password.length < 8) {
      return Response.json(
        { message: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    await connectDB();

    // --- Prevent duplicate registrations ---
    const existing = await User.findOne({ gmail: gmail.toLowerCase() });
    if (existing) {
      return Response.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    // --- Hash password before storing ---
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      gmail: gmail.toLowerCase(),
      password: hashedPassword,
    });

    // --- Never return password or hash in response ---
    return Response.json(
      {
        message: "User registered successfully.",
        user: {
          id: user._id,
          name: user.name,
          gmail: user.gmail,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    // Handle MongoDB duplicate-key error (unique index violation on gmail)
    if (error?.code === 11000) {
      return Response.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }
    console.error("Registration error:", error);
    return Response.json(
      { message: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
