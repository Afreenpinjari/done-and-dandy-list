import type { DayCount } from "@/lib/todos";
import { cn } from "@/lib/utils";

export function WeeklyChart({ week }: { week: readonly DayCount[] }) {
  const total = week.reduce((sum, day) => sum + day.completed, 0);
  const max = Math.max(1, ...week.map((day) => day.completed));
  const todayKey = week.at(-1)?.date;

  return (
    <section aria-labelledby="weekly-heading" className="mt-10">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="weekly-heading" className="font-display text-2xl font-semibold">
          This week
        </h2>
        <p className="text-sm text-muted-foreground">
          {total === 1 ? "1 task done" : `${total} tasks done`} in the last 7 days
        </p>
      </div>

      <ul className="mt-4 grid grid-cols-7 gap-2 rounded-xl border bg-card px-4 pt-5 pb-4 shadow-sheet sm:gap-3">
        {week.map((day) => (
          <li
            key={day.date}
            aria-label={`${day.label}: ${day.completed} done`}
            className="flex flex-col items-center gap-2"
          >
            <span
              aria-hidden="true"
              className={cn(
                "text-sm font-medium tabular-nums",
                day.completed === 0 && "text-muted-foreground",
              )}
            >
              {day.completed}
            </span>
            <span aria-hidden="true" className="flex h-28 w-full items-end rounded-md bg-secondary">
              <span
                className={cn(
                  "w-full rounded-md transition-[height] duration-300",
                  day.date === todayKey ? "bg-primary" : "bg-primary/55",
                )}
                style={{ height: `${(day.completed / max) * 100}%` }}
              />
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "text-xs",
                day.date === todayKey ? "font-semibold" : "text-muted-foreground",
              )}
            >
              {day.label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
