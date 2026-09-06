const TONE_MAP = {
  green: "bg-accent-green/12 text-accent-green",
  amber: "bg-accent-amber/12 text-accent-amber",
  red: "bg-accent-red/12 text-accent-red",
  blue: "bg-accent-blue/12 text-accent-blue",
  muted: "bg-surface2 text-muted",
};

export default function StatusPill({ tone = "muted", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[11px] font-mono leading-none ${TONE_MAP[tone]}`}
    >
      {children}
    </span>
  );
}
