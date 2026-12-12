import { NextResponse } from "next/server";
import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/user";
import Todo from "@/app/models/todo";
import Schedule from "@/app/models/schedule";
import {
  GoogleGenAI,
  Content,
  Part,
  FunctionCallingConfigMode,
  GenerateContentConfig,
} from "@google/genai";
import {
  AGENT_TOOL_DECLARATIONS,
  executeAgentTool,
} from "@/app/lib/agentTools";

const CANDIDATE_MODELS = Array.from(
  new Set([
    process.env.GEMINI_MODEL || "gemini-3.6-flash",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
  ])
);

const MAX_RETRIES_PER_MODEL = 2;
const MAX_TOOL_ROUNDS = 4;
const BASE_DELAY_MS = 600;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(error: any): boolean {
  const status = error?.status ?? error?.code ?? error?.statusCode;
  const message = String(error?.message || "").toUpperCase();

  if (status === 503 || status === 429 || status === 502 || status === 504) {
    return true;
  }
  if (
    message.includes("503") ||
    message.includes("429") ||
    message.includes("UNAVAILABLE") ||
    message.includes("RESOURCE_EXHAUSTED") ||
    message.includes("OVERLOADED") ||
    message.includes("RATE LIMIT")
  ) {
    return true;
  }
  return false;
}

function isPermanentAuthError(error: any): boolean {
  const status = error?.status ?? error?.code ?? error?.statusCode;
  const message = String(error?.message || "").toUpperCase();

  if (status === 401 || status === 403) return true;
  if (message.includes("API_KEY_INVALID") || message.includes("PERMISSION_DENIED")) {
    return true;
  }
  return false;
}

class ModelFallbackSignal extends Error {
  originalError: any;
  sawOverload: boolean;

  constructor(originalError: any, sawOverload: boolean) {
    super(originalError?.message || "Model unavailable");
    this.originalError = originalError;
    this.sawOverload = sawOverload;
  }
}

async function callGenerateContentWithRetry(
  ai: GoogleGenAI,
  model: string,
  contents: Content[],
  config: GenerateContentConfig
) {
  let lastError: any = null;
  let sawOverload = false;

  for (let attempt = 0; attempt < MAX_RETRIES_PER_MODEL; attempt++) {
    try {
      console.log(
        `Agent query using model: ${model} (attempt ${attempt + 1}/${MAX_RETRIES_PER_MODEL})`
      );

      return await ai.models.generateContent({
        model,
        contents,
        config,
      });
    } catch (error: any) {
      lastError = error;
      const status = error?.status ?? error?.code ?? error?.statusCode;

      console.warn(
        `Agent model ${model} error on attempt ${attempt + 1}:`,
        error?.message || error
      );

      if (isPermanentAuthError(error)) {
        throw error;
      }

      if (status === 404 || String(error?.message || "").includes("not found")) {
        throw new ModelFallbackSignal(error, sawOverload);
      }

      if (isRetryableError(error)) {
        sawOverload = true;
        if (attempt < MAX_RETRIES_PER_MODEL - 1) {
          const delay = BASE_DELAY_MS * Math.pow(2, attempt) + Math.random() * 200;
          await sleep(delay);
          continue;
        }
      } else {
        throw new ModelFallbackSignal(error, sawOverload);
      }
    }
  }

  throw new ModelFallbackSignal(lastError, sawOverload);
}

async function runAgentToolLoop(
  ai: GoogleGenAI,
  model: string,
  initialContents: Content[],
  systemInstruction: string,
  userId: string,
  toolCache: Map<string, Record<string, unknown>>
): Promise<string | null> {
  const conversation: Content[] = initialContents.map((c) => ({
    role: c.role,
    parts: c.parts ? [...c.parts] : [],
  }));

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const response = await callGenerateContentWithRetry(ai, model, conversation, {
      systemInstruction,
      tools: [{ functionDeclarations: AGENT_TOOL_DECLARATIONS }],
      toolConfig: {
        functionCallingConfig: {
          mode: FunctionCallingConfigMode.AUTO,
        },
      },
    });

    const functionCalls = response.functionCalls;

    if (functionCalls && functionCalls.length > 0) {
      const toolResults = await Promise.all(
        functionCalls.map(async (call) => {
          const toolName = call.name || "unknown_tool";
          const toolArgs = (call.args || {}) as Record<string, unknown>;
          const cacheKey = `${toolName}:${JSON.stringify(toolArgs)}`;

          if (toolCache.has(cacheKey)) {
            return { call, result: toolCache.get(cacheKey)! };
          }

          const result = await executeAgentTool(toolName, toolArgs, userId);
          toolCache.set(cacheKey, result);
          return { call, result };
        })
      );

      const modelContent: Content = response.candidates?.[0]?.content || {
        role: "model",
        parts: functionCalls.map((fc) => ({ functionCall: fc })),
      };

      const toolResponseParts: Part[] = toolResults.map(({ call, result }) => ({
        functionResponse: {
          ...(call.id ? { id: call.id } : {}),
          name: call.name || "unknown_tool",
          response: result,
        },
      }));

      conversation.push(modelContent, {
        role: "user",
        parts: toolResponseParts,
      });
      continue;
    }

    const text = response.text?.trim();
    if (text) {
      return text;
    }

    return null;
  }

  // Final synthesis turn if tool rounds completed without text response
  const finalResponse = await callGenerateContentWithRetry(ai, model, conversation, {
    systemInstruction,
    tools: [{ functionDeclarations: AGENT_TOOL_DECLARATIONS }],
    toolConfig: {
      functionCallingConfig: {
        mode: FunctionCallingConfigMode.NONE,
      },
    },
  });

  return finalResponse.text?.trim() || null;
}

export async function POST(request: Request) {
  try {
    // 1. Authenticate user
    const user = await getUserFromToken();
    const userId = String((user as any)?.userId || "");

    if (!user || !userId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Read request body
    const body = await request.json();
    const message = body.message?.trim();
    const history = Array.isArray(body.history) ? body.history : [];

    if (!message) {
      return NextResponse.json(
        { message: "Message is required" },
        { status: 400 }
      );
    }

    // 3. Verify Gemini API key
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { message: "Gemini API Key is not configured" },
        { status: 500 }
      );
    }

    // 4. Fetch non-sensitive user context for system prompt
    await connectDB();

    const today = new Date().toISOString().split("T")[0];

    const [dbUser, todos, scheduleDoc] = await Promise.all([
      User.findById(userId)
        .select(
          "name gmail google.email google.calendarConnected google.calendarEmail github.connected github.username notion.connected notion.workspaceName"
        )
        .lean(),
      Todo.find({ userId, date: today }).sort({ createdAt: -1 }).limit(25).lean(),
      Schedule.findOne({ userId, date: today }).lean(),
    ]);

    const userName = dbUser?.name || "there";
    const userEmail = dbUser?.gmail || "";

    const connectedIntegrations: string[] = [];
    if (dbUser?.google?.email) {
      connectedIntegrations.push(`Gmail connected (${dbUser.google.email})`);
    }
    if (dbUser?.google?.calendarConnected && (dbUser?.google?.calendarEmail || dbUser?.google?.email)) {
      connectedIntegrations.push(
        `Google Calendar connected (${dbUser.google.calendarEmail || dbUser.google.email})`
      );
    }
    if (dbUser?.github?.connected && dbUser?.github?.username) {
      connectedIntegrations.push(`GitHub connected (@${dbUser.github.username})`);
    }
    if (dbUser?.notion?.connected) {
      connectedIntegrations.push(
        `Notion connected (${dbUser.notion.workspaceName || "Workspace"})`
      );
    }

    const incompleteTodos = (todos || []).filter((t: any) => !t.completed);
    const completedTodos = (todos || []).filter((t: any) => t.completed);
    const todaySchedule = scheduleDoc?.schedule || [];

    const systemInstruction = `You are Compass.ai, an intelligent personal productivity assistant for ${userName}.
Answer clearly, helpfully, and naturally in concise markdown.

Current User Context:
- User Name: ${userName}
- Account Email: ${userEmail}
- Today's Date (UTC): ${today}
- Connected Services: ${connectedIntegrations.length > 0 ? connectedIntegrations.join(", ") : "None yet"}
- Pending Tasks Today (${incompleteTodos.length}): ${JSON.stringify(
      incompleteTodos.map((t: any) => ({
        task: t.title,
        priority: t.priority || "medium",
        deadline: t.deadline || null,
      }))
    )}
- Completed Tasks Today (${completedTodos.length}): ${JSON.stringify(
      completedTodos.map((t: any) => t.title)
    )}
- Today's AI Schedule (${todaySchedule.length} items): ${JSON.stringify(
      todaySchedule.map((s: any) => ({
        order: s.order,
        task: s.task,
        priority: s.priority,
        reason: s.reason,
      }))
    )}

Available Live Backend Tools:
- get_today_email_count: Retrieves exact count of emails received today and unread emails today from the user's connected Gmail.
- get_recent_emails: Retrieves recent emails (sender, subject, snippet, date, unread status) with optional unreadOnly, todayOnly, limit, and search query filters.
- get_user_tasks: Retrieves today's tasks (completed and pending, with priorities and deadlines).
- get_today_schedule: Retrieves today's AI task schedule and Google Calendar events.
- get_github_profile: Retrieves the user's connected GitHub profile details (username, name, bio, followers, public/private repo counts).
- get_github_repositories: Retrieves the user's GitHub repositories, total repository count, names, descriptions, recently updated repositories, stars, forks, and programming languages.
- get_github_recent_commits: Retrieves the latest 5–10+ commits across the user's repositories (repository name, commit message, author, commit date, commit URL, most recently worked repository), with pagination and optional repo filter.

Strict Rules:
1. ALWAYS call the appropriate live backend tool(s) when the user asks about emails, email counts, unread messages, senders, subjects, tasks, schedule, calendar events, GitHub profile, repositories, latest commits, last commit message, recently worked repository, recent GitHub activity, "what needs my attention", or a summary of their day.
2. NEVER invent, estimate, or guess email counts, repository counts, commits, commit messages, repository details, senders, subjects, tasks, or calendar events. Only state facts returned by the tools or verified context.
3. NEVER claim that you cannot access Gmail, GitHub, tasks, or schedule when a relevant backend tool is available—always invoke the tool first (even if earlier chat history said otherwise).
4. If a tool returns connected: false or error: true, explain the actual reason from the tool response (for example, the service is disconnected or authorization needs renewal on the Integrations page).
5. Keep summaries concise and respectful of privacy; never expose or speculate about credentials or tokens.`;

    const ai = new GoogleGenAI({ apiKey });

    // Build multi-turn content if valid history is provided
    const validHistory = history
      .filter(
        (h: any) =>
          h && typeof h.text === "string" && (h.role === "user" || h.role === "model")
      )
      .map((h: any) => ({
        role: h.role,
        parts: [{ text: h.text }],
      }));

    const initialContents: Content[] = [
      ...validHistory,
      {
        role: "user",
        parts: [{ text: message }],
      },
    ];

    const toolCache = new Map<string, Record<string, unknown>>();
    let lastError: any = null;
    let sawOverload = false;
    let reply = "";

    for (const model of CANDIDATE_MODELS) {
      try {
        const result = await runAgentToolLoop(
          ai,
          model,
          initialContents,
          systemInstruction,
          userId,
          toolCache
        );
        if (result) {
          reply = result;
          break;
        }
      } catch (error: any) {
        if (error instanceof ModelFallbackSignal) {
          lastError = error.originalError;
          if (error.sawOverload) sawOverload = true;
          continue;
        }
        throw error;
      }
    }

    if (!reply) {
      if (sawOverload || isRetryableError(lastError)) {
        return NextResponse.json(
          {
            message:
              "The AI agent is temporarily overloaded. Please try again in a few moments.",
          },
          { status: 503 }
        );
      }
      return NextResponse.json(
        {
          message:
            lastError?.message ||
            "Failed to get an AI response. Please try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      reply,
    });
  } catch (error: any) {
    console.error("Agent API error:", error);

    const isOverload = isRetryableError(error);
    const status = isOverload
      ? 503
      : typeof error?.status === "number" &&
        error.status >= 400 &&
        error.status < 600
      ? error.status
      : 500;

    return NextResponse.json(
      { message: error?.message || "Failed to get an AI response" },
      { status }
    );
  }
}
