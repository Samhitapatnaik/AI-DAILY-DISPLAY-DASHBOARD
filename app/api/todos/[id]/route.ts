import { getUserFromToken } from "@/app/lib/auth";
import Todo from "@/app/models/todo";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromToken();

    if (!user) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = user.userId;
    const todoId = params.id;

    const body = await request.json();
    const { completed, priority, deadline, title } = body;

    // Find todo belonging to this user
    const todo = await Todo.findOne({
      _id: todoId,
      userId: userId,
    });

    if (!todo) {
      return Response.json(
        { message: "Todo not found" },
        { status: 404 }
      );
    }

    // Validate and update completed if provided
    if (completed !== undefined) {
      if (typeof completed !== "boolean") {
        return Response.json(
          { message: "Invalid completed value" },
          { status: 400 }
        );
      }
      todo.completed = completed;
    }

    // Validate and update priority if provided
    if (priority !== undefined) {
      if (typeof priority !== "string" || !["high", "medium", "low"].includes(priority.toLowerCase())) {
        return Response.json(
          { message: "Invalid priority. Must be 'high', 'medium', or 'low'" },
          { status: 400 }
        );
      }
      todo.priority = priority.toLowerCase() as "high" | "medium" | "low";
    }

    // Validate and update deadline if provided
    if (deadline !== undefined) {
      if (deadline !== null && typeof deadline !== "string") {
        return Response.json(
          { message: "Invalid deadline format" },
          { status: 400 }
        );
      }
      todo.deadline = deadline ? deadline.trim() : "";
    }

    // Validate and update title if provided
    if (title !== undefined) {
      if (typeof title !== "string" || title.trim() === "" || title.length > 200) {
        return Response.json(
          { message: "Invalid task title" },
          { status: 400 }
        );
      }
      todo.title = title.trim();
    }

    // Save to MongoDB
    await todo.save();

    // Send updated todo
    return Response.json({
      success: true,
      todo,
    });

  } catch (error) {
    console.error("Patch todo error:", error);

    return Response.json(
      { message: "Something went wrong while trying to patch" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromToken();

    if (!user) {
      return Response.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = user.userId;
    const todoId = params.id;

    const todo = await Todo.findOne({
      _id: todoId,
      userId: userId,
    });

    if (!todo) {
      return Response.json(
        { message: "Todo not found" },
        { status: 404 }
      );
    }

    await Todo.deleteOne({
      _id: todoId,
      userId: userId,
    });

    return Response.json({
      success: true,
      message: "Todo deleted successfully",
    });

  } catch (error) {
    console.error("Delete todo error:", error);

    return Response.json(
      { message: "Failed to delete todo" },
      { status: 500 }
    );
  }
}