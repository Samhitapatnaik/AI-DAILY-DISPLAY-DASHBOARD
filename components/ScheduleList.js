const STATUS_DOT = {
  done: "bg-faint",
  due: "bg-accent-amber",
  upcoming: "bg-accent-blue",
};

export default function ScheduleList({ items }) {
  return (
    <ol className="flex flex-col">
      {items.map((item, i) => {
        const itemKey = item.todoId ? String(item.todoId) : `schedule-item-${i}`;
        return (
          <li key={itemKey} className="flex gap-4 group">
            <div className="flex flex-col items-center">
              <span className="font-mono text-[11px] font-semibold text-muted pt-1 w-8 shrink-0 text-right pr-2">
                {item.time}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <span className={`w-2 h-2 rounded-full mt-1.5 ${STATUS_DOT[item.status]}`} />
              {i < items.length - 1 && <span className="w-px flex-1 bg-border" />}
            </div>
            <div className={`pb-5 min-w-0 flex-1 ${item.status === "done" ? "opacity-50" : ""}`}>
              <div className="flex items-center gap-2">
                <p className="text-[14px] text-ink truncate font-medium">{item.title}</p>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-border text-faint uppercase">
                  {item.kind}
                </span>
              </div>
              {item.reason && (
                <p className="text-[12px] text-muted mt-1 leading-relaxed">
                  {item.reason}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
