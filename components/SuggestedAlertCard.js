const PRIORITY_TONE = {
  High: "bg-accent-red/10 text-accent-red",
  Medium: "bg-accent-amber/10 text-accent-amber",
};

export default function SuggestedAlertCard({ icon: Icon, title, description, priority, apps }) {
  return (
    <div className="rounded-card border border-border bg-surface p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[14px] text-ink font-medium">{title}</p>
        <span
          className={`text-[11px] px-2 py-1 rounded-full font-medium shrink-0 ${PRIORITY_TONE[priority]}`}
        >
          {priority}
        </span>
      </div>
      <p className="text-[12.5px] text-muted leading-relaxed">{description}</p>
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5">
          {apps.map((App, i) => (
            <span
              key={i}
              className="w-6 h-6 rounded-full bg-surface2 border border-border flex items-center justify-center text-muted"
            >
              <App size={12} strokeWidth={2} />
            </span>
          ))}
        </div>
        <button className="flex items-center gap-1.5 text-[12.5px] font-medium text-white bg-accent-purple hover:opacity-90 transition-opacity px-3 py-1.5 rounded-[7px]">
          {Icon ? <Icon size={13} /> : null}
          Use
        </button>
      </div>
    </div>
  );
}
