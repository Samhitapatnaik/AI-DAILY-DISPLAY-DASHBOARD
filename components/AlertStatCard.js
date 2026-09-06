const TONE = {
  pink: "bg-accent-pink/12 text-accent-pink",
  blue: "bg-accent-blue/12 text-accent-blue",
  amber: "bg-accent-amber/12 text-accent-amber",
  green: "bg-accent-green/12 text-accent-green",
};

export default function AlertStatCard({ icon: Icon, value, label, tone }) {
  return (
    <div className="rounded-card border border-border bg-surface px-5 py-5 flex flex-col gap-4">
      <span className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${TONE[tone]}`}>
        <Icon size={18} strokeWidth={2.2} />
      </span>
      <div>
        <p className="font-display text-[26px] leading-none text-ink">{value}</p>
        <p className="text-[13px] text-muted mt-1.5">{label}</p>
      </div>
    </div>
  );
}
