import { NextResponse } from "next/server";
import { getUserFromToken } from "@/app/lib/auth";
import {connectDB} from "@/app/lib/mongodb";
import User from "@/app/models/user";
import { GoogleGenAI } from "@google/genai";

export async function POST(request) {
  try {
    // 1. Check whether the user is logged in
    const user = await getUserFromToken();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Read the user's message
    const body = await request.json();
    const message = body.message?.trim();

    if (!message) {
      return NextResponse.json(
        { message: "Message is required" },
        { status: 400 }
      );
    }

//check gemini api key ante extract cheskuntam laaga
const apiKey=process.env.GEMINI_API_KEY;

if(!apiKey){
  return NextResponse.json(
    {message : "Gemini Api Key is not configured"},
    {status : 500}
  )
}
//intialize gemini
const ai=new GoogleGenAI({ apiKey });

//user type chesina messages or query gemini mana modal ki pampinchali
const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: message,
      config: {
        systemInstruction:
          "You are Compass.ai, a helpful personal AI assistant. " +
          "Answer clearly and naturally. " +
          "Do not claim to know the user's emails, tasks, or schedule " +
          "unless that information is provided to you.",
      },
    });

    const reply=response.text;
     if (!reply) {
      return NextResponse.json(
        { message: "The AI returned an empty response" },
        { status: 502 }
      );
    }
  
    return NextResponse.json({
success:true,
reply,
    });
  }catch(error){
    console.error("Agent API error : " ,error);
     return NextResponse.json(
      { message: "Failed to get an AI response" },
      { status: 500 }
    );
  }
  }