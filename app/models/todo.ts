import mongoose from "mongoose";

interface ITodo {
  userId: mongoose.Types.ObjectId;
  title: string;
  date: string;
  completed: boolean;
  priority?: "high" | "medium" | "low";
  deadline?: string;
}

const todoSchema = new mongoose.Schema<ITodo>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: String,
      required: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    priority: {
      type: String,
      enum: ["high", "medium", "low"],
      default: "medium",
    },
    deadline: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Todo =
  (mongoose.models.Todo as mongoose.Model<ITodo>) ||
  mongoose.model<ITodo>("Todo", todoSchema);

export default Todo;
