import { describe, expect, it } from "vitest";

import {
  buildMonth,
  buildWeek,
  cleanTitle,
  countRemaining,
  filterTodos,
  MAX_TITLE_LENGTH,
  resolveMonth,
  shiftMonth,
} from "@/lib/todos";

const todos = [
  { id: "a", is_done: false },
  { id: "b", is_done: true },
  { id: "c", is_done: false },
];

describe("task rules", () => {
  it("rejects an empty task", () => {
    expect(cleanTitle("   ")).toBeNull();
  });

  it("trims a task and rejects one that is too long", () => {
    expect(cleanTitle("  Buy   milk ")).toBe("Buy milk");
    expect(cleanTitle("x".repeat(MAX_TITLE_LENGTH))).toHaveLength(MAX_TITLE_LENGTH);
    expect(cleanTitle("x".repeat(MAX_TITLE_LENGTH + 1))).toBeNull();
  });

  it("counts only tasks that are not done", () => {
    expect(countRemaining(todos)).toBe(2);
  });

  it("filters by active and done", () => {
    expect(filterTodos(todos, "active").map((t) => t.id)).toEqual(["a", "c"]);
    expect(filterTodos(todos, "done").map((t) => t.id)).toEqual(["b"]);
    expect(filterTodos(todos, "all")).toHaveLength(3);
  });
});

describe("weekly productivity graph", () => {
  const today = new Date(2026, 11, 17); // Thu 17 Dec 2026

  it("shows the last 7 days ending today, oldest first", () => {
    const week = buildWeek([], today);
    expect(week.map((d) => d.date)).toEqual([
      "2026-12-11",
      "2026-12-12",
      "2026-12-13",
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
    ]);
    expect(week.at(-1)?.label).toBe("Thu");
  });

  it("puts each day's completed count on its day and 0 on the rest", () => {
    const week = buildWeek(
      [
        { day: "2026-12-17", completed: 3 },
        { day: "2026-12-14", completed: 1 },
        { day: "2026-12-01", completed: 9 },
      ],
      today,
    );
    expect(week.map((d) => d.completed)).toEqual([0, 0, 0, 1, 0, 0, 3]);
  });
});

describe("daily progress calendar", () => {
  const today = new Date(2026, 11, 17); // Thu 17 Dec 2026

  it("lays out every day of the month starting the week on Monday", () => {
    const month = buildMonth([], "2026-12", today);
    expect(month.title).toBe("December 2026");
    expect(month.days).toHaveLength(31);
    expect(month.leadingBlanks).toBe(1); // 1 Dec 2026 is a Tuesday
    expect(month.from).toBe("2026-12-01");
    expect(month.to).toBe("2026-12-31");
  });

  it("puts completed counts on their days and totals the month", () => {
    const month = buildMonth(
      [
        { day: "2026-12-17", completed: 3 },
        { day: "2026-12-02", completed: 2 },
        { day: "2026-11-30", completed: 9 },
      ],
      "2026-12",
      today,
    );
    expect(month.days[16]?.completed).toBe(3);
    expect(month.days[1]?.completed).toBe(2);
    expect(month.total).toBe(5);
    expect(month.activeDays).toBe(2);
  });

  it("marks today and the days after it", () => {
    const month = buildMonth([], "2026-12", today);
    expect(month.days[16]?.isToday).toBe(true);
    expect(month.days[16]?.isFuture).toBe(false);
    expect(month.days[17]?.isFuture).toBe(true);
  });

  it("moves between months across a year boundary", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2025-12", 1)).toBe("2026-01");
  });

  it("falls back to the current month for a bad or future month", () => {
    expect(resolveMonth(undefined, today)).toBe("2026-12");
    expect(resolveMonth("nonsense", today)).toBe("2026-12");
    expect(resolveMonth("2027-03", today)).toBe("2026-12");
    expect(resolveMonth("2026-10", today)).toBe("2026-10");
  });
});
