const DOT_TONE = {
  green: "bg-accent-green",
  amber: "bg-accent-amber",
  red: "bg-accent-red",
  blue: "bg-accent-blue",
};

export default function StatCard({ label, value, trend, tone }) {
  return (
    <div className="rounded-card border border-border bg-surface px-4 py-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-muted">{label}</p>
        <span className={`w-1.5 h-1.5 rounded-full ${DOT_TONE[tone] || "bg-faint"}`} />
      </div>
      <p className="font-display text-[28px] leading-none text-ink tabular">{value}</p>
      <p className="text-[11px] font-mono text-faint">{trend}</p>
    </div>
  );
}
