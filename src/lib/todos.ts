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
