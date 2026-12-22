import Form from "next/form";
import Link from "next/link";
import { ChevronDown, RotateCcw, Search } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EVENT_TYPES } from "@/lib/event-constants";
import { cn } from "@/lib/utils";
import type { EventType } from "@/types/event";

const FIELD_LABEL_CLASS =
  "text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase";

const SELECT_CLASS =
  "h-11 w-full appearance-none rounded-xl border border-input bg-background px-3.5 pr-9 text-base text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30";

interface EventsToolbarProps {
  search: string;
  eventType: EventType | "";
}

export function EventsToolbar({ search, eventType }: EventsToolbarProps) {
  const hasActiveFilters = Boolean(search || eventType);

  return (
    <Form
      action="/events"
      aria-label="Search and filter upcoming events"
      className="rounded-2xl border border-border/70 bg-card p-4 shadow-lg shadow-primary/5 sm:p-5"
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto] lg:items-end">
        <div className="space-y-2">
          <label htmlFor="event-search" className={FIELD_LABEL_CLASS}>
            Search events
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              key={search}
              id="event-search"
              name="search"
              type="search"
              defaultValue={search}
              placeholder="Search by title…"
              autoComplete="off"
              className="h-11 rounded-xl bg-background pr-3.5 pl-10 text-base md:text-sm dark:bg-input/30"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="event-type" className={FIELD_LABEL_CLASS}>
            Event type
          </label>
          <div className="relative">
            <select
              key={eventType}
              id="event-type"
              name="eventType"
              defaultValue={eventType}
              className={SELECT_CLASS}
            >
              <option value="">All event types</option>
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row lg:justify-end">
          <button
            type="submit"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 w-full gap-2 rounded-xl px-5 text-sm font-semibold shadow-sm shadow-primary/20 sm:w-auto"
            )}
          >
            <Search className="size-4" aria-hidden="true" />
            Apply filters
          </button>
          <Link
            href="/events"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 w-full gap-2 rounded-xl bg-background px-4 text-sm font-semibold sm:w-auto",
              !hasActiveFilters && "text-muted-foreground"
            )}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Clear filters
          </Link>
        </div>
      </div>
    </Form>
  );
}
