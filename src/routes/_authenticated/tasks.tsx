import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate, type ErrorComponentProps } from "@tanstack/react-router";
import { Check, ChevronLeft, ChevronRight, LogOut, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ProgressCalendar } from "@/components/progress-calendar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Input } from "@/components/ui/input";
import { WeeklyChart } from "@/components/weekly-chart";
import { supabase } from "@/integrations/supabase/client";
import {
  buildMonth,
  buildWeek,
  cleanTitle,
  countRemaining,
  filterTodos,
  MAX_TITLE_LENGTH,
  resolveMonth,
  shiftMonth,
  type TodoFilter,
} from "@/lib/todos";
import { cn } from "@/lib/utils";

const todosQuery = queryOptions({
  queryKey: ["todos"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("todos")
      .select("id, title, is_done, created_at")
      .order("created_at", { ascending: false })
      .order("id");
    if (error) throw error;
    return data;
  },
});

const weekQuery = queryOptions({
  queryKey: ["todos", "week"],
  queryFn: async () => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const { data, error } = await supabase.rpc("todos_completed_per_day", { tz });
    if (error) throw error;
    return data;
  },
});

const monthQuery = (key: string) =>
  queryOptions({
    queryKey: ["todos", "month", key],
    queryFn: async () => {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const range = buildMonth([], key, new Date());
      const { data, error } = await supabase.rpc("todos_completed_in_range", {
        from_day: range.from,
        to_day: range.to,
        tz,
      });
      if (error) throw error;
      return data;
    },
  });

const title = "My tasks — DayTrack";
const description = "Your personal to-do list.";

export const Route = createFileRoute("/_authenticated/tasks")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { show?: "active" | "done"; month?: string } => {
    const show = search["show"];
    const month = search["month"];
    return {
      ...(show === "active" || show === "done" ? { show } : {}),
      ...(typeof month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? { month } : {}),
    };
  },
  loaderDeps: ({ search }) => ({ month: search.month }),
  loader: ({ context, deps }) =>
    Promise.all([
      context.queryClient.ensureQueryData(todosQuery),
      context.queryClient.ensureQueryData(weekQuery),
      context.queryClient.ensureQueryData(monthQuery(resolveMonth(deps.month, new Date()))),
    ]),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  errorComponent: TasksError,
  notFoundComponent: () => <p className="p-8 text-center">This page doesn't exist.</p>,
  component: TasksPage,
});

function TasksError({ reset }: ErrorComponentProps) {
  return (
    <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-display text-2xl font-semibold">Your list didn't load</h1>
      <p className="mt-2 text-muted-foreground">Please try again in a moment.</p>
      <Button className="mt-6" onClick={() => reset()}>
        Try again
      </Button>
    </main>
  );
}

const filters: { value: TodoFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "To do" },
  { value: "done", label: "Done" },
];

const calendarNavClass =
  "flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden";

function TasksPage() {
  const { user } = Route.useRouteContext();
  const { show, month: monthParam } = Route.useSearch();
  const filter: TodoFilter = show ?? "all";
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: todos } = useSuspenseQuery(todosQuery);
  const { data: weekRows } = useSuspenseQuery(weekQuery);
  const week = buildWeek(weekRows, new Date());
  const currentMonth = resolveMonth(undefined, new Date());
  const shownMonth = resolveMonth(monthParam, new Date());
  const { data: monthRows } = useSuspenseQuery(monthQuery(shownMonth));
  const calendar = buildMonth(monthRows, shownMonth, new Date());
  const monthSearch = (key: string) => ({
    ...(show ? { show } : {}),
    ...(key === currentMonth ? {} : { month: key }),
  });
  const [draft, setDraft] = useState("");

  const refresh = () => queryClient.invalidateQueries({ queryKey: todosQuery.queryKey });
  const fail = () => toast.error("That didn't save. Please try again.");

  const addTodo = useMutation({
    mutationFn: async (newTitle: string) => {
      const { error } = await supabase.from("todos").insert({ title: newTitle });
      if (error) throw error;
    },
    onSuccess: () => setDraft(""),
    onError: fail,
    onSettled: refresh,
  });

  const toggleTodo = useMutation({
    mutationFn: async (todo: { id: string; is_done: boolean }) => {
      const { error } = await supabase
        .from("todos")
        .update({ is_done: !todo.is_done })
        .eq("id", todo.id);
      if (error) throw error;
    },
    onError: fail,
    onSettled: refresh,
  });

  const deleteTodo = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("todos").delete().eq("id", id);
      if (error) throw error;
    },
    onError: fail,
    onSettled: refresh,
  });

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = cleanTitle(draft);
    if (!cleaned) {
      if (draft.trim().length > 0) toast.error(`Keep a task under ${MAX_TITLE_LENGTH} letters.`);
      return;
    }
    addTodo.mutate(cleaned);
  }

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  const remaining = countRemaining(todos);
  const visible = filterTodos(todos, filter);

  return (
    <main className="mx-auto max-w-xl px-5 py-10 sm:py-16">
      <header className="flex items-center justify-between gap-4">
        <Link to="/" className="font-display text-2xl font-semibold text-primary">
          DayTrack
        </Link>
        <div className="flex min-w-0 items-center gap-1">
          <span className="hidden truncate text-sm text-muted-foreground sm:block">
            {user.email}
          </span>
          <ThemeToggle />
          <Button variant="ghost" size="sm" onClick={() => void handleSignOut()}>
            <LogOut />
            Sign out
          </Button>
        </div>
      </header>

      <h1 className="mt-10 font-display text-4xl font-semibold">My tasks</h1>
      <p className="mt-1 text-muted-foreground" aria-live="polite">
        {todos.length === 0
          ? "Nothing here yet."
          : remaining === 0
            ? "All done. Nice work."
            : `${remaining} left to do`}
      </p>

      <form onSubmit={handleAdd} className="mt-6 flex gap-2">
        <Input
          aria-label="New task"
          placeholder="What do you need to do?"
          value={draft}
          maxLength={MAX_TITLE_LENGTH}
          onChange={(event) => setDraft(event.target.value)}
          className="h-11 bg-card text-base"
        />
        <Button type="submit" className="h-11" disabled={addTodo.isPending}>
          <Plus />
          Add
        </Button>
      </form>

      <nav aria-label="Show tasks" className="mt-6 flex gap-1">
        {filters.map((item) => (
          <Link
            key={item.value}
            to="/tasks"
            search={{
              ...(monthParam ? { month: monthParam } : {}),
              ...(item.value === "all" ? {} : { show: item.value }),
            }}
            aria-current={filter === item.value ? "page" : undefined}
            className={cn(
              "rounded-full px-3 py-1 text-sm font-medium transition-colors",
              filter === item.value
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-secondary",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <section className="mt-4 rounded-xl border bg-card shadow-sheet">
        {visible.length === 0 ? (
          <p className="px-5 py-10 text-center text-muted-foreground">
            {todos.length === 0
              ? "Add your first task above."
              : filter === "done"
                ? "Nothing ticked off yet."
                : "Nothing left to do here."}
          </p>
        ) : (
          <ul className="divide-y">
            {visible.map((todo) => (
              <li key={todo.id} className="group flex items-center gap-3 px-4 py-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={todo.is_done}
                  aria-label={todo.title}
                  onClick={() => toggleTodo.mutate(todo)}
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden",
                    todo.is_done
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border hover:border-primary",
                  )}
                >
                  {todo.is_done ? <Check className="size-3.5" strokeWidth={3} /> : null}
                </button>
                <span
                  className={cn(
                    "min-w-0 flex-1 break-words",
                    todo.is_done && "text-muted-foreground line-through",
                  )}
                >
                  {todo.title}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${todo.title}`}
                  onClick={() => deleteTodo.mutate(todo.id)}
                  className="shrink-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <WeeklyChart week={week} />

      <ProgressCalendar
        month={calendar}
        previous={
          <Link
            to="/tasks"
            search={monthSearch(shiftMonth(shownMonth, -1))}
            resetScroll={false}
            aria-label="Previous month"
            className={calendarNavClass}
          >
            <ChevronLeft className="size-4" />
          </Link>
        }
        next={
          shownMonth === currentMonth ? (
            <span aria-hidden="true" className={cn(calendarNavClass, "opacity-30")}>
              <ChevronRight className="size-4" />
            </span>
          ) : (
            <Link
              to="/tasks"
              search={monthSearch(shiftMonth(shownMonth, 1))}
              resetScroll={false}
              aria-label="Next month"
              className={calendarNavClass}
            >
              <ChevronRight className="size-4" />
            </Link>
          )
        }
      />
    </main>
  );
}
