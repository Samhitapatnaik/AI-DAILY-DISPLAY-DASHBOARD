
import { connectDB } from "@/app/lib/mongodb";
import Todo from "@/app/models/todo";
import { getUserFromToken } from "@/app/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await getUserFromToken();

    if (!user) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Read request body
    const { title, priority, deadline } = await request.json();

    // Validate title before using trim()
    if (
      typeof title !== "string" ||
      title.trim() === "" ||
      title.length > 200
    ) {
      return Response.json(
        { message: "Invalid Task Title" },
        { status: 400 }
      );
    }

    // Validate priority if provided
    let cleanPriority: "high" | "medium" | "low" = "medium";
    if (priority !== undefined) {
      if (typeof priority !== "string" || !["high", "medium", "low"].includes(priority.toLowerCase())) {
        return Response.json(
          { message: "Invalid priority. Must be 'high', 'medium', or 'low'" },
          { status: 400 }
        );
      }
      cleanPriority = priority.toLowerCase() as "high" | "medium" | "low";
    }

    // Validate deadline if provided
    let cleanDeadline = "";
    if (deadline !== undefined && deadline !== null) {
      if (typeof deadline !== "string" || deadline.length > 50) {
        return Response.json(
          { message: "Invalid deadline format" },
          { status: 400 }
        );
      }
      cleanDeadline = deadline.trim();
    }

    await connectDB();

    const userId = user.userId;
    const cleanTitle = title.trim();
    const today = new Date().toISOString().split("T")[0];

    // Escape special regex characters in the title
    const escapedTitle = cleanTitle.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    // Check if the same task already exists today
    const existingTodo = await Todo.findOne({
      userId,
      date: today,
      title: {
        $regex: `^${escapedTitle}$`,
        $options: "i",
      },
    });

    if (existingTodo) {
      return Response.json(
        { message: "This task already exists for today" },
        { status: 409 }
      );
    }

    // Create new Todo if no duplicate exists
    const todo = new Todo({
      userId,
      title: cleanTitle,
      date: today,
      completed: false,
      priority: cleanPriority,
      deadline: cleanDeadline,
    });

    await todo.save();

    return Response.json(
      {
        success: true,
        todo,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create Todo:", error);

    return Response.json(
      { message: "Failed to create Todo" },
      { status: 500 }
    );
  }
}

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

    const today = new Date().toISOString().split("T")[0];

    const todos = await Todo.find({
      userId: user.userId,
      date: today,
    });

    return Response.json({
      success: true,
      todos,
    });
  } catch (error) {
    console.error("Failed to retrieve Todos:", error);

    return Response.json(
      { message: "Failed to retrieve data from database" },
      { status: 500 }
    );
  }
}