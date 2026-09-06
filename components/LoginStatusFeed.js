"use client";

import { useEffect, useState } from "react";
import StatusPill from "./StatusPill";

const FEED = [
  { source: "Calendar", text: "3 meetings pulled in for today", tone: "blue" },
  { source: "Gmail", text: "12 unread sorted into the digest", tone: "amber" },
  { source: "GitHub", text: "1 review request waiting on you", tone: "green" },
  { source: "Compass", text: "Focus block reserved, 3–5pm", tone: "green" },
];

export default function LoginStatusFeed() {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    if (visible >= FEED.length) return;
    const id = setTimeout(() => setVisible((v) => v + 1), 550);
    return () => clearTimeout(id);
  }, [visible]);

  return (
    <div className="flex flex-col gap-2.5">
      {FEED.map((item, i) => (
        <div
          key={item.source}
          className={`flex items-center gap-3 rounded-[8px] border border-border bg-surface/60 px-3.5 py-2.5 transition-all duration-300 ${
            i < visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1"
          }`}
        >
          <StatusPill tone={item.tone}>{item.source}</StatusPill>
          <p className="text-[12.5px] text-muted truncate">{item.text}</p>
        </div>
      ))}
    </div>
  );
}
