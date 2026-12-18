import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const title = "DayTrack — a simple to-do list";
const description =
  "Write down what you need to do, tick it off when it's done. Your list is saved to your account.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const sample = [
  { text: "Water the plants", done: true },
  { text: "Reply to Meera", done: true },
  { text: "Book train tickets", done: false },
  { text: "Finish chapter three", done: false },
];

function Index() {
  return (
    <main className="relative mx-auto grid min-h-screen max-w-5xl items-center gap-12 px-6 py-16 md:grid-cols-2">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div>
        <p className="font-display text-2xl font-semibold text-primary">DayTrack</p>
        <h1 className="mt-6 font-display text-5xl leading-[1.05] font-semibold text-balance sm:text-6xl">
          Write it down. Tick it off.
        </h1>
        <p className="mt-5 max-w-md text-lg text-muted-foreground">
          A calm little to-do list. Add what's on your mind, mark things done, and find your list
          waiting wherever you sign in.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link to="/tasks">Open my list</Link>
        </Button>
      </div>

      <div
        aria-hidden="true"
        className="rotate-1 rounded-xl border bg-card p-6 shadow-sheet sm:p-8"
      >
        <p className="font-display text-xl font-semibold">Today</p>
        <ul className="mt-4 divide-y">
          {sample.map((item) => (
            <li key={item.text} className="flex items-center gap-3 py-3">
              <span
                className={
                  item.done
                    ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                    : "size-5 shrink-0 rounded-full border-2 border-border"
                }
              >
                {item.done ? <Check className="size-3" strokeWidth={3} /> : null}
              </span>
              <span className={item.done ? "text-muted-foreground line-through" : ""}>
                {item.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
