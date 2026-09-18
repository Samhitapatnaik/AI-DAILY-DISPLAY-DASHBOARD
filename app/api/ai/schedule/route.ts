
import { getUserFromToken } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongodb";
import Todo from "@/app/models/todo";
import Schedule from "@/app/models/schedule";
import { GoogleGenAI } from "@google/genai";

function getToday() {
  return new Date().toISOString().split("T")[0];
}

// Generate schedule using the primary model.
async function generateSchedule(
  ai: GoogleGenAI,
  prompt: string,
  responseSchema: any
) {
  const model = "gemini-3.6-flash";

  try {
    console.log(`Trying schedule model: ${model}`);

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema,
      },
    });

    console.log(`Schedule generated using: ${model}`);

    return response;
  } catch (error: any) {
    const status = error?.status ?? error?.code;

    if (status === 503) {
      throw new Error(
        "The AI model is temporarily overloaded. Please try again in a few moments."
      );
    }

    throw error;
  }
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
You are an AI personal assistant.

Create a practical schedule for the user's incomplete tasks.

Incomplete tasks:
${JSON.stringify(
  incompleteTodos.map((todo: any) => ({
    todoId: todo._id.toString(),
    task: todo.title,
  }))
)}

Schedule only the tasks provided.
Do not create extra tasks.
Return each exact todoId without changing it.
Assign one start time per task in "09:00 AM" format.
Do not return time ranges.

For each item return:
- todoId
- time
- task
- priority
- reason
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
              time: { type: "STRING" },
              task: { type: "STRING" },
              priority: { type: "STRING" },
              reason: { type: "STRING" },
            },
            required: [
              "todoId",
              "time",
              "task",
              "priority",
              "reason",
            ],
          },
        },
      },
      required: ["schedule"],
    };

    // Generate schedule using the primary model.
    const response = await generateSchedule(
      ai,
      prompt,
      responseSchema
    );

    const result = JSON.parse(response.text || "{}");

    // Accept only entries linked to real incomplete Todos.
    const validTodoIds = new Set(
      incompleteTodos.map((todo: any) => todo._id.toString())
    );

    const newEntries = (result.schedule || []).filter(
      (item: any) => validTodoIds.has(item.todoId)
    );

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

    return Response.json(
      {
        message:
          error?.message ||
          "Failed to generate schedule",
      },
      { status: 500 }
    );
  }
}