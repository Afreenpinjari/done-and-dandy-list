export const MAX_TITLE_LENGTH = 200;

export type TodoFilter = "all" | "active" | "done";

/** Trims a task title; returns null when it is empty or too long to save. */
export function cleanTitle(raw: string): string | null {
  const title = raw.trim().replace(/\s+/g, " ");
  if (title.length === 0 || title.length > MAX_TITLE_LENGTH) return null;
  return title;
}

export function countRemaining(todos: readonly { is_done: boolean }[]): number {
  return todos.filter((todo) => !todo.is_done).length;
}

export function filterTodos<T extends { is_done: boolean }>(
  todos: readonly T[],
  filter: TodoFilter,
): T[] {
  if (filter === "active") return todos.filter((todo) => !todo.is_done);
  if (filter === "done") return todos.filter((todo) => todo.is_done);
  return [...todos];
}

export type DayCount = { date: string; label: string; completed: number };

function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/**
 * The last 7 days ending today, oldest first, with 0 for days that have no completed tasks.
 * `rows` are per-day totals keyed by YYYY-MM-DD; days outside the week are ignored.
 */
export function buildWeek(
  rows: readonly { day: string; completed: number }[],
  today: Date,
): DayCount[] {
  const totals = new Map(rows.map((row) => [row.day, row.completed]));
  const week: DayCount[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - offset);
    const key = isoDate(date);
    week.push({
      date: key,
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      completed: totals.get(key) ?? 0,
    });
  }
  return week;
}
