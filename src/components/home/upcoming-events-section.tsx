import Link from "next/link";
import { AlertCircle, ArrowRight, CalendarDays, CalendarPlus } from "lucide-react";

import { EventCard } from "@/components/events/event-card";
import { buttonVariants } from "@/components/ui/button";
import { getFeaturedUpcomingEvents } from "@/lib/api-server";
import { isApiError } from "@/lib/api-utils";
import { cn } from "@/lib/utils";
import type { EventRecord } from "@/types/event";

import { UpcomingEventsRetry } from "./upcoming-events-retry";

const DEFAULT_ERROR_MESSAGE =
  "We couldn't load upcoming events right now. Please try again in a moment.";
const NETWORK_ERROR_MESSAGE =
  "We can't reach the events service right now. Check your connection and try again.";

export async function UpcomingEventsSection() {
  let events: EventRecord[] = [];
  let errorMessage: string | null = null;

  try {
    events = await getFeaturedUpcomingEvents();
  } catch (error) {
    errorMessage =
      isApiError(error) && error.isNetworkError
        ? NETWORK_ERROR_MESSAGE
        : DEFAULT_ERROR_MESSAGE;
  }

  return (
    <section
      aria-labelledby="upcoming-events-heading"
      className="border-y border-border/70 bg-secondary/35"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              On the calendar
            </p>
            <h2
              id="upcoming-events-heading"
              className="mt-3 text-3xl font-semibold sm:text-4xl"
            >
              Upcoming events
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Real events shared by neighbours and organisers in the Sheba
              Circle community.
            </p>
          </div>

          <Link
            href="/events"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 w-fit shrink-0 gap-1.5 rounded-xl bg-card px-4 text-sm font-semibold shadow-sm"
            )}
          >
            View All Events
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="mt-10 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-destructive/35 bg-card px-6 py-12 text-center sm:py-14"
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="size-6" aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1.5">
              <h3 className="font-heading text-xl font-semibold">
                Events are taking a short break
              </h3>
              <p className="text-sm leading-6 text-muted-foreground">
                {errorMessage}
              </p>
            </div>
            <UpcomingEventsRetry />
          </div>
        ) : events.length === 0 ? (
          <div className="mt-10 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center sm:py-14">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarDays className="size-6" aria-hidden="true" />
            </span>
            <div className="max-w-md space-y-1.5">
              <h3 className="font-heading text-xl font-semibold">
                No upcoming events yet
              </h3>
              <p className="text-sm leading-6 text-muted-foreground">
                New community events will appear here as soon as someone shares
                one. Want to go first?
              </p>
            </div>
            <Link
              href="/create-event"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
              )}
            >
              <CalendarPlus className="size-4" aria-hidden="true" />
              Create an Event
            </Link>
          </div>
        ) : (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <li key={event._id} className="h-full">
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
