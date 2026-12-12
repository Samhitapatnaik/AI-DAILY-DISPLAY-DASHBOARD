import { FunctionDeclaration, Type } from "@google/genai";
import { connectDB } from "@/app/lib/mongodb";
import Todo from "@/app/models/todo";
import Schedule from "@/app/models/schedule";
import {
  getTodayEmailStatsForUser,
  getRecentEmailsForUser,
  getCalendarEventsForUser,
} from "@/app/lib/gmail";
import {
  getGitHubProfileForUser,
  getGitHubRepositoriesForUser,
  getGitHubRecentCommitsForUser,
} from "@/app/lib/github";

export const AGENT_TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "get_today_email_count",
    description:
      "Get the exact count of emails received today in the user's connected Gmail inbox, along with how many of today's emails are unread. Call this whenever the user asks how many emails they received today or about today's inbox volume.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "get_recent_emails",
    description:
      "Fetch recent emails from the user's connected Gmail inbox, including sender, subject, snippet, date, and unread status. Call this when the user asks about recent emails, unread emails, who emailed them, specific email subjects, or what needs attention in their inbox.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        limit: {
          type: Type.INTEGER,
          description: "Maximum number of emails to return (1 to 15). Defaults to 10.",
        },
        unreadOnly: {
          type: Type.BOOLEAN,
          description: "Set true to return only unread emails.",
        },
        todayOnly: {
          type: Type.BOOLEAN,
          description: "Set true to return only emails received today.",
        },
        query: {
          type: Type.STRING,
          description: "Optional search filter such as sender name/email or subject keyword.",
        },
      },
    },
  },
  {
    name: "get_user_tasks",
    description:
      "Retrieve the user's to-do tasks for today, including title, completion status, priority, and deadline.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        status: {
          type: Type.STRING,
          description: "Filter tasks by 'all', 'pending', or 'completed'. Defaults to 'all'.",
        },
      },
    },
  },
  {
    name: "get_today_schedule",
    description:
      "Retrieve the user's AI-prioritized task schedule for today (with live task completion status) and upcoming Google Calendar events.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "get_github_profile",
    description:
      "Fetch the authenticated user's connected GitHub profile details, including username, name, bio, followers, following, public/private repo counts, and profile URL.",
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: "get_github_repositories",
    description:
      "Fetch the authenticated user's GitHub repositories, total repository count, repository names, descriptions, recently updated repositories, stars, forks, and programming languages. Call this whenever the user asks how many repositories they have, recent GitHub activity, repo details, stars, forks, or languages.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        limit: {
          type: Type.INTEGER,
          description: "Maximum number of repositories to list (1 to 50). Defaults to 15. Total repository counts and language summaries always cover all accessible repositories.",
        },
        sort: {
          type: Type.STRING,
          description: "Sort order: 'updated' (recently updated first, default), 'stars' (most stars first), or 'name'.",
        },
        query: {
          type: Type.STRING,
          description: "Optional filter to match repository name, description, or programming language.",
        },
      },
    },
  },
  {
    name: "get_github_recent_commits",
    description:
      "Fetch the user's latest commits across their GitHub repositories (or for a specific repository), including repository name, commit message, author, commit date, and commit URL. Call this whenever the user asks about latest commits, last commit message, recently worked repository, or recent GitHub activity.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        limit: {
          type: Type.INTEGER,
          description: "Number of recent commits to return (1 to 20, defaults to 10).",
        },
        page: {
          type: Type.INTEGER,
          description: "1-based page number for paginating older commits (defaults to 1).",
        },
        repo: {
          type: Type.STRING,
          description: "Optional repository name or owner/repo filter to get commits from a specific repository.",
        },
      },
    },
  },
];

function getTodayDateString() {
  return new Date().toISOString().split("T")[0];
}

async function getUserTasksForAgent(userId: string, statusFilter = "all") {
  await connectDB();
  const today = getTodayDateString();

  const todos = await Todo.find({ userId, date: today })
    .sort({ createdAt: -1 })
    .lean();

  const normalizedFilter = String(statusFilter || "all").toLowerCase();
  const filteredTodos = todos.filter((todo: any) => {
    if (normalizedFilter === "pending") return !todo.completed;
    if (normalizedFilter === "completed") return Boolean(todo.completed);
    return true;
  });

  return {
    date: today,
    totalCount: todos.length,
    pendingCount: todos.filter((t: any) => !t.completed).length,
    completedCount: todos.filter((t: any) => Boolean(t.completed)).length,
    tasks: filteredTodos.map((t: any) => ({
      id: String(t._id),
      title: t.title,
      priority: t.priority || "medium",
      deadline: t.deadline || "",
      completed: Boolean(t.completed),
    })),
  };
}

async function getTodayScheduleForAgent(userId: string) {
  await connectDB();
  const today = getTodayDateString();

  const [scheduleDoc, todos, calendarResult] = await Promise.all([
    Schedule.findOne({ userId, date: today }).lean(),
    Todo.find({ userId, date: today }).lean(),
    getCalendarEventsForUser(userId),
  ]);

  const todoMap = new Map(
    todos.map((todo: any) => [String(todo._id), todo])
  );

  const scheduleItems = (scheduleDoc?.schedule || []).map((item: any, idx: number) => {
    const matchedTodo: any = item.todoId ? todoMap.get(String(item.todoId)) : null;
    return {
      order: item.order || idx + 1,
      task: matchedTodo?.title || item.task,
      priority: item.priority || matchedTodo?.priority || "medium",
      reason: item.reason,
      completed: Boolean(matchedTodo?.completed),
    };
  });

  return {
    date: today,
    hasAiSchedule: scheduleItems.length > 0,
    aiScheduleItems: scheduleItems,
    calendar: calendarResult,
  };
}

export async function executeAgentTool(
  toolName: string,
  args: Record<string, unknown> = {},
  userId: string
): Promise<Record<string, unknown>> {
  switch (toolName) {
    case "get_today_email_count":
      return (await getTodayEmailStatsForUser(userId)) as Record<string, unknown>;

    case "get_recent_emails":
      return (await getRecentEmailsForUser(userId, {
        limit: typeof args.limit === "number" ? args.limit : undefined,
        unreadOnly: typeof args.unreadOnly === "boolean" ? args.unreadOnly : undefined,
        todayOnly: typeof args.todayOnly === "boolean" ? args.todayOnly : undefined,
        query: typeof args.query === "string" ? args.query : undefined,
      })) as Record<string, unknown>;

    case "get_user_tasks":
      return (await getUserTasksForAgent(
        userId,
        typeof args.status === "string" ? args.status : "all"
      )) as Record<string, unknown>;

    case "get_today_schedule":
      return (await getTodayScheduleForAgent(userId)) as Record<string, unknown>;

    case "get_github_profile":
      return (await getGitHubProfileForUser(userId)) as Record<string, unknown>;

    case "get_github_repositories": {
      const sortVal =
        args.sort === "stars" || args.sort === "name" || args.sort === "updated"
          ? args.sort
          : "updated";
      return (await getGitHubRepositoriesForUser(userId, {
        limit: typeof args.limit === "number" ? args.limit : undefined,
        sort: sortVal,
        query: typeof args.query === "string" ? args.query : undefined,
      })) as Record<string, unknown>;
    }

    case "get_github_recent_commits":
      return (await getGitHubRecentCommitsForUser(userId, {
        limit: typeof args.limit === "number" ? args.limit : undefined,
        page: typeof args.page === "number" ? args.page : undefined,
        repo: typeof args.repo === "string" ? args.repo : undefined,
      })) as Record<string, unknown>;

    default:
      return {
        error: true,
        reason: `Unknown tool requested: ${toolName}`,
      };
  }
}
