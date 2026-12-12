import mongoose from "mongoose";

interface IScheduleItem {
  todoId: mongoose.Types.ObjectId;
  time?: string;
  order?: number;
  task: string;
  priority: string;
  reason: string;
}

interface ISchedule {
  userId: mongoose.Types.ObjectId;
  date: string;
  schedule: IScheduleItem[];
  generatedAt: Date;
}

const scheduleItemSchema = new mongoose.Schema<IScheduleItem>(
  {
    todoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Todo",
      required: true,
    },
    time: { type: String, default: "" },
    order: { type: Number, default: 1 },
    task: { type: String, required: true },
    priority: { type: String, required: true },
    reason: { type: String, required: true },
  },
  { _id: false }
);

const scheduleSchema = new mongoose.Schema<ISchedule>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: String,
      required: true,
    },

    schedule: {
      type: [scheduleItemSchema],
      default: [],
    },

    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const Schedule =
  (mongoose.models.Schedule as mongoose.Model<ISchedule>) ||
  mongoose.model<ISchedule>("Schedule", scheduleSchema);

export default Schedule;