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

export type CalendarDay = {
  date: string;
  dayNumber: number;
  completed: number;
  isToday: boolean;
  isFuture: boolean;
};

export type CalendarMonth = {
  key: string;
  title: string;
  from: string;
  to: string;
  /** Blank cells before the 1st so the grid starts on Monday. */
  leadingBlanks: number;
  days: CalendarDay[];
  total: number;
  activeDays: number;
};

export function monthKey(date: Date): string {
  return isoDate(date).slice(0, 7);
}

/** A valid YYYY-MM that is not after the current month; anything else becomes the current month. */
export function resolveMonth(raw: string | undefined, today: Date): string {
  const current = monthKey(today);
  if (!raw || !/^\d{4}-(0[1-9]|1[0-2])$/.test(raw)) return current;
  return raw > current ? current : raw;
}

export function shiftMonth(key: string, delta: number): string {
  const year = Number(key.slice(0, 4));
  const month = Number(key.slice(5, 7));
  return monthKey(new Date(year, month - 1 + delta, 1));
}

/**
 * Every day of one month with how many tasks were completed on it.
 * `rows` are per-day totals keyed by YYYY-MM-DD; days outside the month are ignored.
 */
export function buildMonth(
  rows: readonly { day: string; completed: number }[],
  key: string,
  today: Date,
): CalendarMonth {
  const year = Number(key.slice(0, 4));
  const monthIndex = Number(key.slice(5, 7)) - 1;
  const first = new Date(year, monthIndex, 1);
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();
  const totals = new Map(rows.map((row) => [row.day, row.completed]));
  const todayKey = isoDate(today);

  const days: CalendarDay[] = [];
  for (let dayNumber = 1; dayNumber <= dayCount; dayNumber++) {
    const date = isoDate(new Date(year, monthIndex, dayNumber));
    days.push({
      date,
      dayNumber,
      completed: totals.get(date) ?? 0,
      isToday: date === todayKey,
      isFuture: date > todayKey,
    });
  }

  return {
    key,
    title: first.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    from: isoDate(first),
    to: isoDate(new Date(year, monthIndex, dayCount)),
    leadingBlanks: (first.getDay() + 6) % 7,
    days,
    total: days.reduce((sum, day) => sum + day.completed, 0),
    activeDays: days.filter((day) => day.completed > 0).length,
  };
}
