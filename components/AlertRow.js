const APP_TONE = {
  Gmail: "bg-accent-red/10 text-accent-red",
  Calendar: "bg-accent-blue/10 text-accent-blue",
  GitHub: "bg-ink/10 text-ink",
  WhatsApp: "bg-accent-green/10 text-accent-green",
  Compass: "bg-accent-purple/10 text-accent-purple",
};

const TAG_TONE = {
  High: "bg-accent-red/10 text-accent-red",
  Medium: "bg-accent-amber/10 text-accent-amber",
  Low: "bg-faint/15 text-muted",
  Triggered: "bg-accent-purple/10 text-accent-purple",
  Resolved: "bg-accent-green/10 text-accent-green",
  source: "bg-surface2 text-muted border border-border",
};

export default function AlertRow({ icon: Icon, app, title, detail, time, priority, status }) {
  return (
    <div className="flex gap-4 py-5 border-b border-border last:border-0">
      <span
        className={`shrink-0 w-9 h-9 rounded-[9px] flex items-center justify-center ${
          APP_TONE[app] || "bg-surface2 text-muted"
        }`}
      >
        <Icon size={16} strokeWidth={2} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[14.5px] text-ink font-medium">{title}</p>
          <span className="text-[11px] text-faint shrink-0 pt-0.5 whitespace-nowrap">{time}</span>
        </div>
        <p className="text-[13px] text-muted mt-1.5 leading-relaxed max-w-[64ch]">{detail}</p>
        <div className="flex items-center gap-2 mt-3">
          <span className={`text-[11px] px-2 py-1 rounded-full ${TAG_TONE.source}`}>{app}</span>
          <span className={`text-[11px] px-2 py-1 rounded-full font-medium ${TAG_TONE[priority]}`}>
            {priority}
          </span>
          <span className={`text-[11px] px-2 py-1 rounded-full font-medium ${TAG_TONE[status]}`}>
            {status}
          </span>
        </div>
      </div>
    </div>
  );
}
