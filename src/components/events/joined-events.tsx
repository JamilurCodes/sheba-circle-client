"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarClock,
  CalendarDays,
  CalendarX2,
  HandHeart,
  History,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";

import {
  JoinedEventCard,
  type JoinedEventView,
} from "@/components/events/joined-event-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getEventById, getMyJoinedEvents, isApiError } from "@/lib/api";
import { authCallbackHref } from "@/lib/auth-redirect";
import { isEventPast } from "@/lib/event-format";
import { isEventType, isValidEventId } from "@/lib/event-validation";
import { cn } from "@/lib/utils";

const NETWORK_ERROR_MESSAGE =
  "We can't reach the events service right now. Check your connection and try again.";
const DEFAULT_LOAD_ERROR_MESSAGE =
  "We couldn't load your joined events right now. Please try again in a moment.";

type LoadStatus = "loading" | "ready" | "error";
type SectionTone = "upcoming" | "past" | "unavailable";

interface LoadErrorState {
  message: string;
  showSignIn: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function trimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function validDateString(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  return Number.isNaN(new Date(value).getTime()) ? null : value;
}

function sanitizeParticipation(
  raw: unknown,
  index: number
): JoinedEventView {
  const record = isRecord(raw) ? raw : {};
  const participationId = trimmedString(record._id);
  const rawEventId = trimmedString(record.eventId);
  const eventId =
    rawEventId && isValidEventId(rawEventId) ? rawEventId : null;
  const title = trimmedString(record.eventTitle);
  const eventDate = validDateString(record.eventDate);
  const joinedAt = validDateString(record.joinedAt);
  const imageUrl = trimmedString(record.eventImageUrl) || null;
  const location = trimmedString(record.eventLocation) || null;
  const eventType = isEventType(record.eventType)
    ? record.eventType
    : null;
  const missingEventReference = !eventId || !title || !eventDate;

  return {
    key: `${participationId || "joined"}-${index}`,
    eventId,
    title,
    eventType,
    imageUrl,
    location,
    eventDate,
    joinedAt,
    isUnavailable: missingEventReference,
  };
}

async function verifyJoinedEvent(
  event: JoinedEventView
): Promise<JoinedEventView> {
  if (event.isUnavailable || !event.eventId) return event;

  try {
    await getEventById(event.eventId, { auth: "none" });
    return event;
  } catch (error) {
    if (
      isApiError(error) &&
      (error.isNotFound || error.isValidationError)
    ) {
      return { ...event, isUnavailable: true };
    }

    // Keep the snapshot visible if only the existence check could not reach
    // the API. The event details page has its own friendly error handling.
    return event;
  }
}

function getLoadError(error: unknown): LoadErrorState {
  if (!isApiError(error)) {
    return { message: DEFAULT_LOAD_ERROR_MESSAGE, showSignIn: false };
  }

  if (error.isUnauthorized) {
    return {
      message:
        "Your session has expired. Please sign in again to see the events you've joined.",
      showSignIn: true,
    };
  }

  if (error.isForbidden) {
    return {
      message:
        "You don't have permission to view these joined events with this account.",
      showSignIn: false,
    };
  }

  return {
    message: error.isNetworkError
      ? NETWORK_ERROR_MESSAGE
      : error.message.trim() || DEFAULT_LOAD_ERROR_MESSAGE,
    showSignIn: false,
  };
}

function JoinedEventsSkeleton() {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Loading your joined events…
      </p>

      <div aria-hidden="true" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-48" />
          </div>
          <Skeleton className="hidden h-6 w-32 rounded-full sm:block" />
        </div>

        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <li
              key={index}
              className="flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
            >
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="px-5 pt-5">
                <Skeleton className="h-6 w-4/5" />
              </div>
              <div className="space-y-2.5 px-5 pt-3 pb-5">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <div className="mt-1 border-t border-border/60 pt-2.5">
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
              <div className="mt-auto flex justify-end border-t border-border/70 bg-muted/40 px-3 py-2.5">
                <Skeleton className="h-8 w-28 rounded-lg" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function JoinedEventsEmptyState() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-lg shadow-primary/5 sm:py-16">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <HandHeart className="size-6" aria-hidden="true" />
      </span>
      <div className="max-w-lg space-y-1.5">
        <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
          Your next moment
        </p>
        <h2 className="font-heading text-2xl font-semibold text-balance sm:text-3xl">
          Your community journey starts here.
        </h2>
        <p className="text-sm leading-6 text-muted-foreground sm:text-base">
          Explore upcoming activities and find an opportunity to make a
          difference.
        </p>
      </div>
      <Link
        href="/events"
        className={cn(
          buttonVariants({ size: "lg" }),
          "h-11 gap-2 rounded-xl px-5 text-sm font-semibold shadow-lg shadow-primary/20"
        )}
      >
        <CalendarDays className="size-4" aria-hidden="true" />
        Browse Events
      </Link>
    </div>
  );
}

function JoinedEventSection({
  headingId,
  eyebrow,
  title,
  count,
  countLabel,
  icon: Icon,
  tone,
  events,
}: {
  headingId: string;
  eyebrow: string;
  title: string;
  count: number;
  countLabel: string;
  icon: LucideIcon;
  tone: SectionTone;
  events: JoinedEventView[];
}) {
  const isPast = tone === "past";
  const isUnavailable = tone === "unavailable";

  return (
    <section aria-labelledby={headingId} className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p
            className={cn(
              "text-xs font-semibold tracking-[0.16em] uppercase",
              isUnavailable
                ? "text-brand-accent-foreground dark:text-brand-accent"
                : isPast
                  ? "text-muted-foreground"
                  : "text-primary"
            )}
          >
            {eyebrow}
          </p>
          <h2
            id={headingId}
            className={cn(
              "mt-1 font-heading text-2xl font-semibold sm:text-[1.65rem]",
              isPast && "text-foreground/90"
            )}
          >
            {title}
          </h2>
        </div>

        <p
          role="status"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Icon
            className={cn(
              "size-4 shrink-0",
              isUnavailable
                ? "text-brand-accent-foreground dark:text-brand-accent"
                : isPast
                  ? "text-muted-foreground"
                  : "text-primary"
            )}
            aria-hidden="true"
          />
          <span>
            <span className="font-semibold text-foreground">{count}</span>{" "}
            {countLabel}
          </span>
        </p>
      </div>

      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {events.map((event) => (
          <li key={event.key} className="h-full">
            <JoinedEventCard event={event} isPast={isPast} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function JoinedEvents() {
  const [events, setEvents] = useState<JoinedEventView[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState<LoadErrorState | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const latestRequestRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    const requestId = ++latestRequestRef.current;

    const loadJoinedEvents = async () => {
      try {
        const data = await getMyJoinedEvents();

        if (!Array.isArray(data)) {
          if (cancelled || requestId !== latestRequestRef.current) return;
          setLoadError({
            message: DEFAULT_LOAD_ERROR_MESSAGE,
            showSignIn: false,
          });
          setStatus("error");
          return;
        }

        const sanitized = data.map((item, index) =>
          sanitizeParticipation(item, index)
        );
        const verified = await Promise.all(
          sanitized.map((item) => verifyJoinedEvent(item))
        );

        if (cancelled || requestId !== latestRequestRef.current) return;

        setEvents(verified);
        setLoadError(null);
        setStatus("ready");
      } catch (error) {
        if (cancelled || requestId !== latestRequestRef.current) return;
        setLoadError(getLoadError(error));
        setStatus("error");
      }
    };

    void loadJoinedEvents();

    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  const handleRetry = () => {
    setStatus("loading");
    setLoadError(null);
    setLoadAttempt((attempt) => attempt + 1);
  };

  if (status === "loading") {
    return <JoinedEventsSkeleton />;
  }

  if (status === "error") {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-destructive/35 bg-card px-6 py-12 text-center shadow-lg shadow-primary/5 sm:py-14"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" aria-hidden="true" />
        </span>
        <div className="max-w-md space-y-1.5">
          <h2 className="font-heading text-2xl font-semibold">
            We couldn&apos;t load your joined events
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            {loadError?.message ?? DEFAULT_LOAD_ERROR_MESSAGE}
          </p>
          {loadError?.showSignIn ? (
            <p className="text-sm leading-6">
              <Link
                href={authCallbackHref("/login", "/joined-events")}
                className="font-semibold text-primary underline underline-offset-4"
              >
                Sign in again to continue
              </Link>
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            size="lg"
            className="h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
            onClick={handleRetry}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
          <Link
            href="/events"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 gap-2 rounded-xl bg-card px-4 text-sm font-semibold"
            )}
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return <JoinedEventsEmptyState />;
  }

  const now = new Date();
  const upcomingEvents: JoinedEventView[] = [];
  const pastEvents: JoinedEventView[] = [];
  const unavailableEvents: JoinedEventView[] = [];

  for (const event of events) {
    if (event.isUnavailable || !event.eventDate) {
      unavailableEvents.push(event);
    } else if (isEventPast(event.eventDate, now)) {
      pastEvents.push(event);
    } else {
      upcomingEvents.push(event);
    }
  }

  return (
    <div className="space-y-12">
      {upcomingEvents.length > 0 ? (
        <JoinedEventSection
          headingId="joined-upcoming-heading"
          eyebrow="Ahead on your calendar"
          title="Upcoming Events"
          count={upcomingEvents.length}
          countLabel={`upcoming ${
            upcomingEvents.length === 1 ? "event" : "events"
          }`}
          icon={CalendarClock}
          tone="upcoming"
          events={upcomingEvents}
        />
      ) : null}

      {pastEvents.length > 0 ? (
        <JoinedEventSection
          headingId="joined-past-heading"
          eyebrow="Moments you shared"
          title="Past Events"
          count={pastEvents.length}
          countLabel={`past ${pastEvents.length === 1 ? "event" : "events"}`}
          icon={History}
          tone="past"
          events={pastEvents}
        />
      ) : null}

      {unavailableEvents.length > 0 ? (
        <JoinedEventSection
          headingId="joined-unavailable-heading"
          eyebrow="Needs attention"
          title="Unavailable Events"
          count={unavailableEvents.length}
          countLabel={`unavailable ${
            unavailableEvents.length === 1 ? "event" : "events"
          }`}
          icon={CalendarX2}
          tone="unavailable"
          events={unavailableEvents}
        />
      ) : null}
    </div>
  );
}
