import { connectDB } from "@/app/lib/mongodb";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken"
import User from "@/app/models/user";
//post sends data to backend
export async function POST(request: Request) {
  try {
    const body = await request.json();
    console.log("Login Body" , body);

const { gmail, password } = body;
    await connectDB();
    const user = await User.findOne({ gmail });

    if (!user) {
      return Response.json(
        {
          message: "Invalid Gmail or password",
        },
        { status: 401 }
      );
    }

    if (user.password !== password) {
      return Response.json(
        {
          message: "Invalid Gmail or password",
        },
        { status: 401 }
      );
    }
//succesfull lgin aite token cerate avutadhi
    const token=jwt.sign({
      userId:user._id,
      gmail:user.gmail,
    },
    process.env.JWT_SECRET!,
    {
      expiresIn:"1h"
    }
  );
   //now we are storing the token in cookie instead of stroing in localstorage
  const cookiestore = await cookies();
   cookiestore.set("token" , token,{
    httpOnly:true,
    secure:process.env.Node_ENV==="production",
    sameSite:"lax",
    maxAge:60*60,
    path:"/",
   });

  return Response.json({
    message:"Login Successful",
    token,
    user,
  },
  {status:200}
);
  } catch (error) {
    console.error(error);

    return Response.json(
      {
        message: "Login failed",
      },
      { status: 500 }
    );
  }
}