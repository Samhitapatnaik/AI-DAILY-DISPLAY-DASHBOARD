"use client";

export default function ToggleRow({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-6 py-4 border-b border-border last:border-0">
      <div className="min-w-0">
        <p className="text-[14px] text-ink">{label}</p>
        {description && <p className="text-[12px] text-muted mt-0.5">{description}</p>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`shrink-0 w-10 h-6 rounded-full relative transition-colors
        ${checked ? "bg-accent-green/70" : "bg-surface2 border border-border"}`}
      >
        <span
          className={`absolute top-1 w-4 h-4 rounded-full bg-ink transition-all
          ${checked ? "left-5" : "left-1"}`}
        />
      </button>
    </div>
  );
}
