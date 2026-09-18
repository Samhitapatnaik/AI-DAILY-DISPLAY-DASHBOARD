export const briefing = {
  greetingName: "Samhita",
  focusSummary:
    "3 meetings, 1 deadline, and a clear afternoon block from 2 to 5pm.",
};

export const stats = [
  {
    label: "Emails received today",
    value: "—",
    trend: "Gmail data will appear here",
    tone: "blue",
  },
  {
    label: "Tasks",
    value: "—",
    trend: "Your personal tasks",
    tone: "green",
  },
  {
    label: "Calendar events today",
    value: "—",
    trend: "Connect Calendar",
    tone: "blue",
  },
  {
    label: "Important items",
    value: "—",
    trend: "Needs your attention",
    tone: "amber",
  },
];

export const schedule = [
  { time: "09:30", title: "Standup — Web Tech lab team", kind: "meeting", status: "done" },
  { time: "11:00", title: "Submit Setu module 4 review", kind: "deadline", status: "due" },
  { time: "13:00", title: "Lunch", kind: "personal", status: "upcoming" },
  { time: "15:00", title: "Focus block — Payments page", kind: "focus", status: "upcoming" },
  { time: "18:30", title: "Mock interview prep call", kind: "meeting", status: "upcoming" },
];

export const tasks = [
  { title: "Wire OTP verification screen", project: "Setu", priority: "high", done: false },
  { title: "Reply to Prof. Rao — report extension", project: "Email", priority: "high", done: false },
  { title: "Push resume tweaks (GitHub link)", project: "Resume", priority: "medium", done: false },
  { title: "Review quantum computing notes", project: "Exam prep", priority: "medium", done: true },
  { title: "Merge admin dashboard branch", project: "Setu", priority: "low", done: false },
];

export const integrationsList = [
  {
    name: "Google Calendar",
    description: "Pulls meetings and deadlines into today's briefing.",
    status: "disconnected",
    lastSync: "Never connected",
  },
  {
    name: "Gmail",
    description: "Summarizes unread mail into the daily digest.",
    status: "disconnected",
    lastSync: "Never connected",
  },
  {
    name: "GitHub",
    description: "Tracks open PRs and review requests across repos.",
    status: "disconnected",
    lastSync: "Never connected",
  },
  {
    name: "Notion",
    description: "Syncs project notes and lab reports as tasks.",
    status: "disconnected",
    lastSync: "Never connected",
  },
  {
    name: "Slack",
    description: "Surfaces mentions and DMs that need a reply.",
    status: "disconnected",
    lastSync: "Never connected",
  },
  {
    name: "Linear",
    description: "Brings in issues assigned to you as tasks.",
    status: "disconnected",
    lastSync: "Never connected",
  },
];

export const alertStats = [
  { value: 4, label: "Active Alerts", tone: "pink", icon: "bell" },
  { value: 5, label: "Triggered Today", tone: "blue", icon: "clock" },
  { value: 3, label: "High Priority Alerts", tone: "amber", icon: "flag" },
  { value: 1, label: "Resolved Alerts", tone: "green", icon: "check" },
];

export const alertsList = [
  {
    app: "GitHub",
    icon: "github",
    title: "Setu deploy failed on preview branch",
    detail: "Build broke on the Payments page — missing env var STRIPE_KEY.",
    time: "8 min ago",
    priority: "High",
    status: "Triggered",
  },
  {
    app: "Gmail",
    icon: "mail",
    title: "Domain(s) expiring soon",
    detail: "A notification indicates that you have domain(s) expiring soon and need to renew them to retain ownership.",
    time: "1 minute ago",
    priority: "High",
    status: "Triggered",
  },
  {
    app: "Calendar",
    icon: "calendar",
    title: "Deadline in 3 hours",
    detail: "Setu module 4 review is due at 11:00 today.",
    time: "40 min ago",
    priority: "Medium",
    status: "Triggered",
  },
  {
    app: "Compass",
    icon: "sparkles",
    title: "Weekly digest ready",
    detail: "Your focus-time summary for last week is ready to view.",
    time: "3 hours ago",
    priority: "Low",
    status: "Resolved",
  },
  {
    app: "GitHub",
    icon: "github",
    title: "New PR review requested",
    detail: "Teammate opened #48 — locker QR flow — for your review.",
    time: "5 hours ago",
    priority: "Medium",
    status: "Triggered",
  },
];

export const aiSuggestedAlerts = [
  {
    icon: "sparkles",
    title: "Domain Renewal Alert",
    description:
      "Receive an alert for critical messages regarding domain expiry or renewal, to prevent service disruption.",
    priority: "High",
    apps: ["mail"],
  },
  {
    icon: "sparkles",
    title: "New Appointment Request",
    description:
      "Get notified when new requests for scheduling appointments or calls are received, especially from important contacts.",
    priority: "Medium",
    apps: ["mail", "message"],
  },
  {
    icon: "sparkles",
    title: "Urgent Connection / Follow-up",
    description:
      "Surface time-sensitive replies from contacts who are waiting on you, so nothing important slips through.",
    priority: "Medium",
    apps: ["mail"],
  },
];