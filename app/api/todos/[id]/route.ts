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

    const { completed } = await request.json();

    // Validate completed
    if (typeof completed !== "boolean") {
      return Response.json(
        { message: "Invalid completed value" },
        { status: 400 }
      );
    }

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

    // Update
    todo.completed = completed;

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