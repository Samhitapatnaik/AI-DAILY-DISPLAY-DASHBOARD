import { connectDB } from "@/app/lib/mongodb";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import User from "@/app/models/user";
import bcrypt from "bcryptjs";

// Detect bcrypt hashes by their standard prefix ($2a$, $2b$, $2y$)
function isBcryptHash(value: string): boolean {
  return /^\$2[aby]\$/.test(value);
}

// Simple email format check (same regex as register route)
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Escape special regex characters so user-supplied email is safe inside RegExp
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { gmail, password } = body;

    // --- Server-side validation: type and format checks ---
    if (!gmail || typeof gmail !== "string" || !isValidEmail(gmail.trim())) {
      return Response.json(
        { message: "A valid email address is required." },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string") {
      return Response.json(
        { message: "Password is required." },
        { status: 400 }
      );
    }

    await connectDB();

    // Case-insensitive lookup using an anchored regex.
    // This finds both legacy mixed-case records ("User@Example.com")
    // and newly normalised lowercase records ("user@example.com").
    const user = await User.findOne({
      gmail: { $regex: new RegExp(`^${escapeRegex(gmail.trim())}$`, "i") },
    });

    if (!user) {
      // Generic message — do not reveal whether the email exists
      return Response.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    // --- Password verification with legacy plain-text migration ---
    let passwordValid = false;

    if (isBcryptHash(user.password)) {
      // Modern path: stored password is already a bcrypt hash
      passwordValid = await bcrypt.compare(password, user.password);
    } else {
      // Legacy path: stored password is still plain text
      passwordValid = user.password === password;

      if (passwordValid) {
        // Migrate immediately: hash and persist the new hash
        const hashed = await bcrypt.hash(password, 12);
        await User.updateOne(
          { _id: user._id },
          { $set: { password: hashed } }
        );
        console.log(
          `Migrated plain-text password to bcrypt for user: ${user._id}`
        );
      }
    }

    if (!passwordValid) {
      return Response.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    // --- Create JWT (store email in lowercase for consistency) ---
    const token = jwt.sign(
      {
        userId: user._id,
        gmail: user.gmail.toLowerCase(),
      },
      process.env.JWT_SECRET!,
      { expiresIn: "1h" }
    );

    // --- Store token in HttpOnly cookie ---
    const cookieStore = await cookies();
    cookieStore.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60,
      path: "/",
    });

    // --- Never return password, hash, or raw JWT token in response ---
    return Response.json(
      {
        message: "Login successful.",
        user: {
          id: user._id,
          name: user.name,
          gmail: user.gmail.toLowerCase(),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login error:", error);
    return Response.json(
      { message: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}