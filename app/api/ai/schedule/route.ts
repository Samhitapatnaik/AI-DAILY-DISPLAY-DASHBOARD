import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import Todo from "@/app/models/todo";
import Schedule from "@/app/models/schedule";
import { GoogleGenAI } from "@google/genai";

function getToday() {
  return new Date().toISOString().split("T")[0];
}

const CANDIDATE_MODELS = Array.from(
  new Set([
    process.env.GEMINI_MODEL || "gemini-3.6-flash",
    "gemini-2.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash",
  ])
);

const MAX_RETRIES_PER_MODEL = 2; // 1 initial attempt + 1 retry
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

class ServiceOverloadedError extends Error {
  status = 503;
  constructor(message: string) {
    super(message);
    this.name = "ServiceOverloadedError";
  }
}

// Generate schedule using candidate models with limited retry and fallback.
async function generateSchedule(
  ai: GoogleGenAI,
  prompt: string,
  responseSchema: any
) {
  let lastError: any = null;
  let sawOverload = false;

  for (const model of CANDIDATE_MODELS) {
    for (let attempt = 0; attempt < MAX_RETRIES_PER_MODEL; attempt++) {
      try {
        console.log(`Trying schedule model: ${model} (attempt ${attempt + 1}/${MAX_RETRIES_PER_MODEL})`);

        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema,
          },
        });

        console.log(`Schedule successfully generated using: ${model}`);
        return response;
      } catch (error: any) {
        lastError = error;
        const status = error?.status ?? error?.code ?? error?.statusCode;

        console.warn(`Model ${model} failed on attempt ${attempt + 1}:`, error?.message || error);

        // Permanent auth error: do not retry or continue to other models
        if (isPermanentAuthError(error)) {
          throw error;
        }

        // Model not found (404): skip immediately to the next candidate model
        if (status === 404 || String(error?.message || "").includes("not found")) {
          break;
        }

        if (isRetryableError(error)) {
          sawOverload = true;
          // Apply limited exponential backoff with jitter if retry budget remains
          if (attempt < MAX_RETRIES_PER_MODEL - 1) {
            const delay = BASE_DELAY_MS * Math.pow(2, attempt) + Math.random() * 200;
            console.log(`Retrying ${model} in ${Math.round(delay)}ms...`);
            await sleep(delay);
            continue;
          }
        } else {
          // Non-retryable error for this model (e.g. 400): break to fallback model
          break;
        }
      }
    }
  }

  if (sawOverload || isRetryableError(lastError)) {
    throw new ServiceOverloadedError(
      "The AI model is temporarily overloaded. Please try again in a few moments."
    );
  }

  throw lastError || new Error("Failed to generate schedule with available models.");
}

// GET: Fetch the saved schedule only.
export async function GET() {
  try {
    const user = await getUserFromToken();

    if (!user) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const today = getToday();

    const savedSchedule = await Schedule.findOne({
      userId: user.userId,
      date: today,
    });

    return Response.json({
      success: true,
      schedule: savedSchedule?.schedule || [],
      source: savedSchedule ? "database" : "none",
    });
  } catch (error) {
    console.error("Get schedule error:", error);

    return Response.json(
      { message: "Failed to fetch schedule" },
      { status: 500 }
    );
  }
}

// POST: Generate/update today's schedule.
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

    const today = getToday();

    const [existingSchedule, todos] = await Promise.all([
      Schedule.findOne({
        userId: user.userId,
        date: today,
      }),
      Todo.find({
        userId: user.userId,
        date: today,
      }),
    ]);

    // Preserve schedule entries for completed Todos.
    const completedEntries = (
      existingSchedule?.schedule || []
    ).filter((item: any) => {
      const matchingTodo = todos.find(
        (todo: any) =>
          todo._id.toString() === item.todoId?.toString()
      );

      return matchingTodo?.completed === true;
    });

    // Send only incomplete Todos to Gemini.
    const incompleteTodos = todos.filter(
      (todo: any) => !todo.completed
    );

    // If no incomplete Todos, save only preserved completed entries.
    if (incompleteTodos.length === 0) {
      const savedSchedule = await Schedule.findOneAndUpdate(
        { userId: user.userId, date: today },
        {
          $set: {
            schedule: completedEntries,
            generatedAt: new Date(),
          },
        },
        { returnDocument: "after", upsert: true }
      );

      return Response.json({
        success: true,
        schedule: savedSchedule.schedule,
        source: "database",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return Response.json(
        { message: "Gemini API key is not configured" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
You are an AI personal productivity assistant and executive planner.

Analyze the user's incomplete tasks and organize them into an optimal, prioritized execution sequence based on:
1. Deadlines & Urgency: Tasks with explicit deadlines, time constraints, or imminent dependencies must be placed first according to urgency.
2. Impact & Priority: Critical, high-leverage tasks should be tackled before minor items. Respect user-specified priority ("high", "medium", "low").
3. Logical Flow: Order tasks so related context or prerequisite actions naturally lead into one another.

Incomplete tasks:
${JSON.stringify(
  incompleteTodos.map((todo: any) => ({
    todoId: todo._id.toString(),
    task: todo.title,
    priority: todo.priority || "medium",
    deadline: todo.deadline || null,
  }))
)}

Instructions:
- Order all tasks from highest to lowest priority and urgency.
- Do NOT invent or make up deadlines if a task does not have one (deadline is null).
- Do NOT assign fixed start times, time ranges, or arbitrary clock times (e.g. do not assign "09:00 AM").
- Assign an order number starting at 1 (1 being the highest priority/most urgent task).
- Return each exact todoId without changing it.
- Schedule only the tasks provided; do not invent or add extra tasks.

For each item return:
- todoId: string matching the provided task
- order: integer (1 for top priority, 2 for second, etc.)
- task: original task name
- priority: "high", "medium", or "low" (reflecting the task's priority)
- reason: a concise 1-sentence explanation of why this task is in this position considering its priority and deadline
`;

    const responseSchema = {
      type: "OBJECT",
      properties: {
        schedule: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              todoId: { type: "STRING" },
              order: { type: "INTEGER" },
              task: { type: "STRING" },
              priority: { type: "STRING" },
              reason: { type: "STRING" },
            },
            required: [
              "todoId",
              "order",
              "task",
              "priority",
              "reason",
            ],
          },
        },
      },
      required: ["schedule"],
    };

    // Generate schedule using candidate models with fallback & retry
    const response = await generateSchedule(
      ai,
      prompt,
      responseSchema
    );

    const result = JSON.parse(response.text || "{}");

    // Accept only entries linked to real incomplete Todos and sort by order
    const validTodoMap = new Map(
      incompleteTodos.map((todo: any) => [todo._id.toString(), todo])
    );

    const newEntries = (result.schedule || [])
      .filter((item: any) => item?.todoId && validTodoMap.has(item.todoId))
      .sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
      .map((item: any, idx: number) => {
        const originalTodo = validTodoMap.get(item.todoId);
        return {
          todoId: item.todoId,
          order: typeof item.order === "number" ? item.order : idx + 1,
          time: `#${typeof item.order === "number" ? item.order : idx + 1}`,
          task: originalTodo?.title || item.task,
          priority:
            item.priority && ["high", "medium", "low"].includes(item.priority.toLowerCase())
              ? item.priority.toLowerCase()
              : originalTodo?.priority || "medium",
          reason: typeof item.reason === "string" ? item.reason : "Scheduled based on priority",
        };
      });

    // Completed entries stay untouched.
    const finalSchedule = [
      ...completedEntries,
      ...newEntries,
    ];

    // Update today's saved schedule.
    const savedSchedule = await Schedule.findOneAndUpdate(
      { userId: user.userId, date: today },
      {
        $set: {
          schedule: finalSchedule,
          generatedAt: new Date(),
        },
      },
      { returnDocument: "after", upsert: true }
    );

    return Response.json({
      success: true,
      schedule: savedSchedule.schedule,
      source: "ai",
    });
  } catch (error: any) {
    console.error("Generate schedule error:", error);

    const isOverload =
      error instanceof ServiceOverloadedError ||
      error?.status === 503 ||
      error?.code === 503 ||
      isRetryableError(error);

    const statusCode = isOverload
      ? 503
      : typeof error?.status === "number" && error.status >= 400 && error.status < 600
      ? error.status
      : 500;

    return Response.json(
      {
        message:
          error?.message ||
          "Failed to generate schedule",
      },
      { status: statusCode }
    );
  }
}
