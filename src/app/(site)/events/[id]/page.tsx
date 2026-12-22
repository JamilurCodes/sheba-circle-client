import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck2,
  CalendarDays,
  ChevronRight,
  Clock,
  History,
  MapPin,
  UserRound,
} from "lucide-react";

import { EventParticipation } from "@/components/events/event-participation";
import { EventThumbnail } from "@/components/events/event-thumbnail";
import { EventTypeBadge } from "@/components/events/event-type-badge";
import { UpcomingEventsRetry } from "@/components/home/upcoming-events-retry";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getEventDetails } from "@/lib/api-server";
import { isApiError } from "@/lib/api-utils";
import {
  formatEventDate,
  formatEventDateTime,
  formatEventTime,
  isEventPast,
} from "@/lib/event-format";
import { isValidEventId } from "@/lib/event-validation";
import { cn } from "@/lib/utils";
import type { EventDetails } from "@/types/event";

const DEFAULT_ERROR_MESSAGE =
  "We couldn't load this event right now. Please try again in a moment.";
const NETWORK_ERROR_MESSAGE =
  "We can't reach the events service right now. Check your connection and try again.";

const FOCUS_RING =
  "rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
const OUTLINE_ACTION_CLASS =
  "h-10 gap-2 rounded-xl bg-card px-4 text-sm font-semibold";

interface EventDetailsPageProps {
  params: Promise<{ id: string }>;
}

type EventLoadResult =
  | { status: "success"; event: EventDetails }
  | { status: "not-found" }
  | { status: "error"; message: string };

const loadEvent = cache(async (id: string): Promise<EventLoadResult> => {
  if (!isValidEventId(id)) {
    return { status: "not-found" };
  }

  try {
    const event = await getEventDetails(id);

    if (!event || typeof event._id !== "string" || !event.title) {
      return { status: "not-found" };
    }

    return { status: "success", event };
  } catch (error) {
    if (isApiError(error) && (error.isNotFound || error.isValidationError)) {
      return { status: "not-found" };
    }

    return {
      status: "error",
      message:
        isApiError(error) && error.isNetworkError
          ? NETWORK_ERROR_MESSAGE
          : DEFAULT_ERROR_MESSAGE,
    };
  }
});

function metaDescription(value: string): string {
  const compact = value.replace(/\s+/g, " ").trim();

  if (!compact) {
    return "View community service event details and join in on Sheba Circle.";
  }

  return compact.length > 155 ? `${compact.slice(0, 152)}…` : compact;
}

export async function generateMetadata({
  params,
}: EventDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await loadEvent(id);

  if (result.status !== "success") {
    return {
      title: result.status === "not-found" ? "Event not found" : "Event details",
      description: "View community service event details on Sheba Circle.",
    };
  }

  const { event } = result;

  return {
    title: event.title,
    description: metaDescription(event.description),
  };
}

function EventBreadcrumb({ title }: { title?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-1.5 text-sm text-muted-foreground sm:gap-2">
        <li className="shrink-0">
          <Link href="/" className={cn("transition-colors hover:text-foreground", FOCUS_RING)}>
            Home
          </Link>
        </li>
        <li aria-hidden="true" className="shrink-0">
          <ChevronRight className="size-4 text-muted-foreground/70" />
        </li>
        <li className="shrink-0">
          <Link
            href="/events"
            className={cn("transition-colors hover:text-foreground", FOCUS_RING)}
          >
            Upcoming Events
          </Link>
        </li>
        {title ? (
          <>
            <li aria-hidden="true" className="shrink-0">
              <ChevronRight className="size-4 text-muted-foreground/70" />
            </li>
            <li className="min-w-0 flex-1">
              <span
                aria-current="page"
                title={title}
                className="block truncate font-medium text-foreground"
              >
                {title}
              </span>
            </li>
          </>
        ) : null}
      </ol>
    </nav>
  );
}

function EventLoadError({ message }: { message: string }) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-20">
      <EventBreadcrumb />
      <div
        role="alert"
        className="mt-8 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-destructive/35 bg-card px-6 py-12 text-center sm:py-14"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" aria-hidden="true" />
        </span>
        <div className="max-w-md space-y-1.5">
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">
            We couldn&apos;t load this event
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">{message}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <UpcomingEventsRetry />
          <Link
            href="/events"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              OUTLINE_ACTION_CLASS
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Upcoming Events
          </Link>
        </div>
      </div>
    </section>
  );
}

export default async function EventDetailsPage({
  params,
}: EventDetailsPageProps) {
  const { id } = await params;
  const result = await loadEvent(id);

  if (result.status === "not-found") {
    notFound();
  }

  if (result.status === "error") {
    return <EventLoadError message={result.message} />;
  }

  const { event } = result;
  const isPast = isEventPast(event.eventDate);
  const location = event.location?.trim() || "Location to be announced";
  const organizer = event.createdByName?.trim() || "Sheba Circle organiser";
  const description =
    event.description?.trim() ||
    "More details about this event will be shared soon.";
  const participantCount = Number.isFinite(event.participantCount)
    ? Math.max(0, event.participantCount)
    : 0;

  return (
    <article aria-labelledby="event-title">
      <div className="relative isolate overflow-hidden border-b border-border/70 bg-secondary/35">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -top-28 -right-20 size-[26rem] rounded-full bg-accent/60 blur-3xl" />
          <div className="absolute top-1/2 -left-32 size-80 rounded-full bg-primary/10 blur-3xl" />
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-10 sm:px-6 sm:pb-12 lg:px-8 lg:pt-8 lg:pb-14">
          <EventBreadcrumb title={event.title} />

          <header className="mt-7 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2">
              <EventTypeBadge
                eventType={event.eventType}
                className="bg-card/90"
              />
              <Badge
                variant="outline"
                className={cn(
                  "h-6 gap-1.5 px-2.5 text-[0.7rem] font-semibold tracking-wide",
                  isPast
                    ? "border-border bg-muted/60 text-muted-foreground"
                    : "border-primary/20 bg-primary/10 text-primary"
                )}
              >
                {isPast ? (
                  <History className="size-3" aria-hidden="true" />
                ) : (
                  <CalendarCheck2 className="size-3" aria-hidden="true" />
                )}
                {isPast ? "Past event" : "Upcoming event"}
              </Badge>
            </div>

            <h1
              id="event-title"
              className="mt-4 text-3xl leading-tight font-semibold tracking-tight break-words text-balance sm:text-4xl lg:text-5xl"
            >
              {event.title}
            </h1>

            <div className="mt-5 flex flex-col gap-2.5 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
              <span className="inline-flex items-start gap-2">
                <CalendarDays
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>{formatEventDateTime(event.eventDate)}</span>
              </span>
              <span className="inline-flex items-start gap-2">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="break-words">{location}</span>
              </span>
            </div>
          </header>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="min-w-0 space-y-6 sm:space-y-8">
            <div className="overflow-hidden rounded-2xl bg-muted shadow-lg shadow-primary/5 ring-1 ring-foreground/10 sm:rounded-3xl">
              <EventThumbnail
                src={event.imageUrl}
                alt={`${event.title} — event photo`}
                className="aspect-[16/10] w-full sm:aspect-[16/9]"
              />
            </div>

            <section
              aria-labelledby="event-description-heading"
              className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-7 lg:p-8"
            >
              <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                About this event
              </p>
              <h2
                id="event-description-heading"
                className="mt-2 text-2xl font-semibold sm:text-[1.65rem]"
              >
                Event details
              </h2>
              <p className="mt-4 max-w-[68ch] text-base leading-7 break-words whitespace-pre-wrap text-foreground/85 sm:leading-8">
                {description}
              </p>
            </section>
          </div>

          <aside
            aria-label="Event information and registration"
            className="min-w-0 lg:sticky lg:top-24"
          >
            <div className="overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-foreground/10">
              <div className="border-b border-border/70 bg-muted/40 px-5 py-4">
                <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                  Plan your visit
                </p>
                <h2 className="mt-1.5 font-heading text-xl font-semibold">
                  Practical details
                </h2>
              </div>

              <dl className="divide-y divide-border/70">
                <div className="flex gap-3 px-5 py-4">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CalendarDays className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Date
                    </dt>
                    <dd className="mt-1 text-sm leading-6 font-medium text-foreground">
                      {formatEventDate(event.eventDate)}
                    </dd>
                  </div>
                </div>

                <div className="flex gap-3 px-5 py-4">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Clock className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Time
                    </dt>
                    <dd className="mt-1 text-sm leading-6 font-medium text-foreground">
                      {formatEventTime(event.eventDate)}
                    </dd>
                  </div>
                </div>

                <div className="flex gap-3 px-5 py-4">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <MapPin className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Location
                    </dt>
                    <dd className="mt-1 text-sm leading-6 font-medium break-words text-foreground">
                      {location}
                    </dd>
                  </div>
                </div>

                <div className="flex gap-3 px-5 py-4">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <UserRound className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Organiser
                    </dt>
                    <dd className="mt-1 text-sm leading-6 font-medium break-words text-foreground">
                      {organizer}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="border-t border-border/70 bg-muted/25 p-5">
                <EventParticipation
                  eventId={event._id}
                  eventDate={event.eventDate}
                  initialParticipantCount={participantCount}
                />
              </div>
            </div>

            <Link
              href="/events"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "mt-3 h-10 w-full justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Upcoming Events
            </Link>
          </aside>
        </div>
      </div>
    </article>
  );
}
