import type { ReactNode } from "react";

import type { CalendarMonth } from "@/lib/todos";
import { cn } from "@/lib/utils";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Darker squares mean more tasks finished that day, relative to the month's best day.
const shades = [
  "bg-secondary text-foreground",
  "bg-primary/25 text-foreground",
  "bg-primary/50 text-foreground",
  "bg-primary/75 text-primary-foreground",
  "bg-primary text-primary-foreground",
];

function shadeFor(completed: number, best: number): string {
  if (completed === 0) return shades[0] ?? "";
  const level = Math.min(4, Math.max(1, Math.ceil((completed / best) * 4)));
  return shades[level] ?? "";
}

export function ProgressCalendar({
  month,
  previous,
  next,
}: {
  month: CalendarMonth;
  previous: ReactNode;
  next: ReactNode;
}) {
  const best = Math.max(1, ...month.days.map((day) => day.completed));
  const monthName = month.title.split(" ")[0] ?? "";

  return (
    <section aria-labelledby="calendar-heading" className="mt-10">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="calendar-heading" className="font-display text-2xl font-semibold">
          Daily progress
        </h2>
        <p className="text-sm text-muted-foreground">
          {month.total === 0
            ? "No tasks done this month"
            : `${month.total === 1 ? "1 task" : `${month.total} tasks`} done on ${
                month.activeDays === 1 ? "1 day" : `${month.activeDays} days`
              }`}
        </p>
      </div>

      <div className="mt-4 rounded-xl border bg-card p-4 shadow-sheet">
        <div className="flex items-center justify-between">
          {previous}
          <p className="font-medium" aria-live="polite">
            {month.title}
          </p>
          {next}
        </div>

        <ul aria-hidden="true" className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
          {weekdays.map((name) => (
            <li key={name} className="text-center text-xs text-muted-foreground">
              {name}
            </li>
          ))}
        </ul>

        <ul className="mt-2 grid grid-cols-7 gap-1.5 sm:gap-2">
          {Array.from({ length: month.leadingBlanks }, (_, index) => (
            <li key={`blank-${index}`} aria-hidden="true" />
          ))}
          {month.days.map((day) => (
            <li
              key={day.date}
              aria-label={`${monthName} ${day.dayNumber}: ${day.completed} done`}
              aria-current={day.isToday ? "date" : undefined}
              className={cn(
                "flex aspect-square flex-col items-center justify-center rounded-lg text-sm leading-tight",
                shadeFor(day.completed, best),
                day.isFuture && "bg-transparent text-muted-foreground/60",
                day.isToday && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
              )}
            >
              <span aria-hidden="true" className={cn(day.isToday && "font-semibold")}>
                {day.dayNumber}
              </span>
              {day.completed > 0 ? (
                <span aria-hidden="true" className="text-[0.65rem] font-semibold tabular-nums">
                  {day.completed} ✓
                </span>
              ) : null}
            </li>
          ))}
        </ul>

        <div
          aria-hidden="true"
          className="mt-4 flex items-center justify-end gap-1.5 text-xs text-muted-foreground"
        >
          Fewer
          {shades.map((shade) => (
            <span key={shade} className={cn("size-3 rounded-sm", shade)} />
          ))}
          More
        </div>
      </div>
    </section>
  );
}
