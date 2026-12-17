import { describe, expect, it } from "vitest";

import { cleanTitle, countRemaining, filterTodos, MAX_TITLE_LENGTH } from "@/lib/todos";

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
