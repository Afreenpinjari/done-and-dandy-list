import { describe, expect, it } from "vitest";

import {
  buildWeek,
  cleanTitle,
  countRemaining,
  filterTodos,
  MAX_TITLE_LENGTH,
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
