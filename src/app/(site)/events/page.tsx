import { Suspense } from "react";
import type { Metadata } from "next";
import { CalendarDays, Sparkles } from "lucide-react";

import { EventsResults } from "@/components/events/events-results";
import { EventsResultsSkeleton } from "@/components/events/events-results-skeleton";
import { EventsToolbar } from "@/components/events/events-toolbar";
import { EventsInvalidQuery } from "@/components/events/invalid-query-state";
import {
  parseEventsSearchParams,
  type EventsSearchParams,
} from "@/lib/events-query";

export const metadata: Metadata = {
  title: "Upcoming Events",
  description:
    "Discover upcoming community-service events near you. Search by title, filter by event type, and find a cause to show up for with Sheba Circle.",
};

interface EventsPageProps {
  searchParams: Promise<EventsSearchParams>;
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const parsed = parseEventsSearchParams(await searchParams);
  const hasInvalidParams = parsed.errors.length > 0;
  const resultsKey = JSON.stringify(parsed.query);

  return (
    <>
      <section
        aria-labelledby="events-page-heading"
        className="relative isolate overflow-hidden border-b border-border/70 bg-secondary/35"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -top-28 -right-20 size-[26rem] rounded-full bg-accent/60 blur-3xl" />
          <div className="absolute top-1/2 -left-32 size-80 rounded-full bg-primary/10 blur-3xl" />
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 pt-12 pb-24 sm:px-6 sm:pt-16 sm:pb-28 lg:px-8 lg:pt-20 lg:pb-32">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-xs font-semibold tracking-[0.14em] text-primary uppercase shadow-sm">
              <CalendarDays className="size-3.5" aria-hidden="true" />
              Upcoming events
            </p>

            <h1
              id="events-page-heading"
              className="mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
            >
              Find events.{" "}
              <span className="text-primary">Make a difference.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Discover community-service activities shared by organisers and
              neighbours across Sheba Circle. Search by title, filter by event
              type, and find a cause close to your heart.
            </p>

            <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground sm:items-center">
              <Sparkles
                className="mt-0.5 size-3.5 shrink-0 text-brand-accent-foreground sm:mt-0 dark:text-brand-accent"
                aria-hidden="true"
              />
              <span>
                Only future events are listed. New activities appear here as
                soon as they are shared.
              </span>
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="event-results-heading"
        className="relative mx-auto -mt-12 w-full max-w-7xl px-4 pb-16 sm:-mt-14 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24"
      >
        <h2 id="event-results-heading" className="sr-only">
          Upcoming event results
        </h2>

        <EventsToolbar
          search={parsed.searchInput}
          eventType={parsed.eventTypeInput}
        />

        <div className="mt-8 sm:mt-10">
          {hasInvalidParams ? (
            <EventsInvalidQuery errors={parsed.errors} />
          ) : (
            <Suspense
              key={resultsKey}
              fallback={
                <EventsResultsSkeleton
                  count={Math.min(parsed.query.limit, 6)}
                />
              }
            >
              <EventsResults query={parsed.query} />
            </Suspense>
          )}
        </div>
      </section>
    </>
  );
}
