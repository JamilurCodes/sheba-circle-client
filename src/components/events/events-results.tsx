import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  RotateCcw,
  SearchX,
} from "lucide-react";

import { EventCard } from "@/components/events/event-card";
import { EventsPagination } from "@/components/events/events-pagination";
import { EventsInvalidQuery } from "@/components/events/invalid-query-state";
import { UpcomingEventsRetry } from "@/components/home/upcoming-events-retry";
import { buttonVariants } from "@/components/ui/button";
import { getUpcomingEvents } from "@/lib/api-server";
import { isApiError } from "@/lib/api-utils";
import {
  buildEventsHref,
  hasEventsFilters,
  type EventsQuery,
} from "@/lib/events-query";
import { cn } from "@/lib/utils";

const DEFAULT_ERROR_MESSAGE =
  "We couldn't load upcoming events right now. Please try again in a moment.";
const NETWORK_ERROR_MESSAGE =
  "We can't reach the events service right now. Check your connection and try again.";

const PRIMARY_ACTION_CLASS =
  "h-10 gap-2 rounded-xl px-4 text-sm font-semibold";
const OUTLINE_ACTION_CLASS =
  "h-10 gap-2 rounded-xl bg-card px-4 text-sm font-semibold";

interface EventsResultsProps {
  query: EventsQuery;
}

function FilterSummary({ query }: { query: EventsQuery }) {
  const hasFilters = hasEventsFilters(query);
  if (!hasFilters) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {query.search ? (
        <span className="inline-flex max-w-full items-center rounded-full border border-border/70 bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
          <span className="truncate">
            Search: <span className="text-foreground">“{query.search}”</span>
          </span>
        </span>
      ) : null}
      {query.eventType ? (
        <span className="inline-flex items-center rounded-full border border-border/70 bg-muted/60 px-3 py-1 text-xs font-medium text-muted-foreground">
          Type: <span className="ml-1 text-foreground">{query.eventType}</span>
        </span>
      ) : null}
    </div>
  );
}

export async function EventsResults({ query }: EventsResultsProps) {
  let result;

  try {
    result = await getUpcomingEvents(query);
  } catch (error) {
    if (isApiError(error) && error.isValidationError) {
      return (
        <EventsInvalidQuery
          errors={[
            "Some of these filter values aren't accepted by the events service.",
          ]}
        />
      );
    }

    const message =
      isApiError(error) && error.isNetworkError
        ? NETWORK_ERROR_MESSAGE
        : DEFAULT_ERROR_MESSAGE;

    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-destructive/35 bg-card px-6 py-12 text-center sm:py-14"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" aria-hidden="true" />
        </span>
        <div className="max-w-md space-y-1.5">
          <h2 className="font-heading text-xl font-semibold">
            Events are taking a short break
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">{message}</p>
        </div>
        <UpcomingEventsRetry />
      </div>
    );
  }

  const events = Array.isArray(result.events) ? result.events : [];
  const { pagination } = result;
  const hasFilters = hasEventsFilters(query);

  if (events.length === 0) {
    if (pagination.total > 0 && query.page > pagination.totalPages) {
      const lastPage = Math.max(1, pagination.totalPages);
      const lastPageHref = buildEventsHref({ ...query, page: lastPage });

      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center sm:py-14">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CalendarDays className="size-6" aria-hidden="true" />
          </span>
          <div className="max-w-md space-y-1.5">
            <h2 className="font-heading text-xl font-semibold">
              This page is past the end of the results
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              There {pagination.total === 1 ? "is" : "are"}{" "}
              <span className="font-medium text-foreground">
                {pagination.total}
              </span>{" "}
              upcoming {pagination.total === 1 ? "event" : "events"} across{" "}
              {lastPage} {lastPage === 1 ? "page" : "pages"} for these filters.
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href={lastPageHref}
              className={cn(
                buttonVariants({ size: "lg" }),
                PRIMARY_ACTION_CLASS
              )}
            >
              Go to page {lastPage}
            </Link>
            {hasFilters ? (
              <Link
                href="/events"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  OUTLINE_ACTION_CLASS
                )}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Clear filters
              </Link>
            ) : null}
          </div>
        </div>
      );
    }

    if (hasFilters) {
      let description =
        "Try a different keyword or event type to find your next opportunity.";

      if (query.search && query.eventType) {
        description = `No upcoming events match “${query.search}” in ${query.eventType}. Try a different keyword or event type.`;
      } else if (query.search) {
        description = `No upcoming events match “${query.search}”. Try a different keyword.`;
      } else if (query.eventType) {
        description = `There are no upcoming ${query.eventType} events right now. Try another event type or check back soon.`;
      }

      return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center sm:py-14">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <SearchX className="size-6" aria-hidden="true" />
          </span>
          <div className="max-w-lg space-y-1.5">
            <h2 className="font-heading text-xl font-semibold">
              No events match your filters
            </h2>
            <p className="text-sm leading-6 wrap-break-word text-muted-foreground">
              {description}
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href="/events"
              className={cn(
                buttonVariants({ size: "lg" }),
                PRIMARY_ACTION_CLASS
              )}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Clear filters
            </Link>
            <Link
              href="/create-event"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                OUTLINE_ACTION_CLASS
              )}
            >
              <CalendarPlus className="size-4 text-primary" aria-hidden="true" />
              Create an Event
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center sm:py-14">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <CalendarDays className="size-6" aria-hidden="true" />
        </span>
        <div className="max-w-md space-y-1.5">
          <h2 className="font-heading text-xl font-semibold">
            No upcoming events yet
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            New community events will appear here as soon as organisers share
            them. Check back soon, or create the first one.
          </p>
        </div>
        <Link
          href="/create-event"
          className={cn(buttonVariants({ size: "lg" }), PRIMARY_ACTION_CLASS)}
        >
          <CalendarPlus className="size-4" aria-hidden="true" />
          Create an Event
        </Link>
      </div>
    );
  }

  const start = (pagination.page - 1) * pagination.limit + 1;
  const end = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          role="status"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground"
        >
          <CheckCircle2
            className="size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>
            Showing{" "}
            <span className="font-semibold text-foreground">
              {start}–{end}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {pagination.total}
            </span>{" "}
            upcoming {pagination.total === 1 ? "event" : "events"}
          </span>
        </p>
        <FilterSummary query={query} />
      </div>

      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <li key={event._id} className="h-full">
            <EventCard event={event} />
          </li>
        ))}
      </ul>

      <EventsPagination query={query} pagination={pagination} />
    </>
  );
}
