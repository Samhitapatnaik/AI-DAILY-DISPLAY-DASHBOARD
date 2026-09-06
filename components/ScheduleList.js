const STATUS_DOT = {
  done: "bg-faint",
  due: "bg-accent-amber",
  upcoming: "bg-accent-blue",
};

export default function ScheduleList({ items }) {
  return (
    <ol className="flex flex-col">
      {items.map((item, i) => (
        <li key={item.title} className="flex gap-4 group">
          <div className="flex flex-col items-center">
            <span className="font-mono text-[11px] text-faint pt-1 w-11 shrink-0 text-right pr-3">
              {item.time}
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className={`w-2 h-2 rounded-full mt-1.5 ${STATUS_DOT[item.status]}`} />
            {i < items.length - 1 && <span className="w-px flex-1 bg-border" />}
          </div>
          <div className={`pb-6 min-w-0 ${item.status === "done" ? "opacity-50" : ""}`}>
            <p className="text-[14px] text-ink truncate">{item.title}</p>
            <p className="text-[11px] text-faint font-mono mt-0.5 capitalize">{item.kind}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
