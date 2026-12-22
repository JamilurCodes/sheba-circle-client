import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  CalendarX2,
  History,
  MapPin,
} from "lucide-react";

import { EventThumbnail } from "@/components/events/event-thumbnail";
import { EventTypeBadge } from "@/components/events/event-type-badge";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatEventDate, formatEventDateTime } from "@/lib/event-format";
import { cn } from "@/lib/utils";
import type { EventType } from "@/types/event";

const FOCUS_RING =
  "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export interface JoinedEventView {
  key: string;
  eventId: string | null;
  title: string;
  eventType: EventType | null;
  imageUrl: string | null;
  location: string | null;
  eventDate: string | null;
  joinedAt: string | null;
  isUnavailable: boolean;
}

interface JoinedEventCardProps {
  event: JoinedEventView;
  isPast?: boolean;
}

function UnavailableJoinedEventCard({ event }: { event: JoinedEventView }) {
  const title = event.title.trim() || "Event unavailable";

  return (
    <Card className="h-full gap-0 overflow-hidden rounded-2xl border border-dashed border-border bg-card/75 py-0 ring-0">
      <div className="flex h-full flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
            <CalendarX2 className="size-5" aria-hidden="true" />
          </span>
          <Badge
            variant="outline"
            className="h-6 gap-1.5 border-border bg-background/80 px-2.5 text-[0.7rem] font-semibold tracking-wide text-muted-foreground"
          >
            <AlertCircle className="size-3" aria-hidden="true" />
            Unavailable
          </Badge>
        </div>

        <CardHeader className="px-0 pt-4">
          <CardTitle
            className="line-clamp-2 text-lg leading-snug font-semibold text-foreground/90"
            title={title}
          >
            {title}
          </CardTitle>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col gap-2 px-0 pt-2 pb-5 text-sm leading-6 text-muted-foreground">
          <p>
            This joined event is no longer available. It may have been removed
            by the organiser, or its event record is incomplete.
          </p>
          <p>
            Your other joined events are still listed here. Explore upcoming
            activities to find another way to help.
          </p>
        </CardContent>

        <div className="mt-auto border-t border-border/70 pt-4">
          <Link
            href="/events"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-9 gap-1 rounded-lg px-3 text-sm font-medium text-primary hover:bg-primary/10 hover:text-primary",
              FOCUS_RING
            )}
          >
            Browse Events
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}

export function JoinedEventCard({
  event,
  isPast = false,
}: JoinedEventCardProps) {
  if (event.isUnavailable || !event.eventId || !event.eventDate) {
    return <UnavailableJoinedEventCard event={event} />;
  }

  const eventHref = `/events/${encodeURIComponent(event.eventId)}`;
  const title = event.title.trim() || "Untitled event";
  const location = event.location?.trim() || "Location to be announced";
  const joinedDate = event.joinedAt ? formatEventDate(event.joinedAt) : null;

  return (
    <Card
      className={cn(
        "group/card h-full gap-0 overflow-hidden rounded-2xl py-0 ring-1 transition-shadow duration-200 hover:shadow-lg hover:shadow-primary/5",
        isPast ? "bg-card/90 ring-border/70" : "ring-foreground/10"
      )}
    >
      <div className="relative">
        <EventThumbnail
          src={event.imageUrl}
          alt={`${title} — event photo`}
          className={cn(
            "aspect-[16/10] w-full",
            isPast && "opacity-85 saturate-[0.85]"
          )}
        />
        {event.eventType ? (
          <EventTypeBadge
            eventType={event.eventType}
            className="absolute top-3 left-3 z-10"
          />
        ) : (
          <Badge
            variant="outline"
            className="absolute top-3 left-3 z-10 h-6 border-foreground/10 bg-background/95 px-2.5 text-[0.7rem] font-semibold tracking-wide text-muted-foreground shadow-sm backdrop-blur-sm"
          >
            Uncategorised
          </Badge>
        )}
        <Badge
          variant="outline"
          className={cn(
            "absolute top-3 right-3 z-10 h-6 gap-1.5 px-2.5 text-[0.7rem] font-semibold tracking-wide shadow-sm backdrop-blur-sm",
            isPast
              ? "border-border bg-background/95 text-muted-foreground"
              : "border-primary bg-primary text-primary-foreground"
          )}
        >
          {isPast ? (
            <History className="size-3" aria-hidden="true" />
          ) : (
            <CalendarClock className="size-3" aria-hidden="true" />
          )}
          {isPast ? "Completed" : "Upcoming"}
        </Badge>
      </div>

      <CardHeader className="px-5 pt-5">
        <CardTitle
          className={cn(
            "line-clamp-2 text-lg leading-snug font-semibold",
            isPast && "text-foreground/90"
          )}
          title={title}
        >
          <Link
            href={eventHref}
            className={cn(
              "rounded-sm transition-colors group-hover/card:text-primary",
              FOCUS_RING
            )}
          >
            {title}
          </Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-2.5 px-5 pt-3 pb-5 text-sm">
        <p
          className={cn(
            "flex items-start gap-2",
            isPast ? "text-muted-foreground" : "font-medium text-foreground"
          )}
        >
          <CalendarDays
            className={cn(
              "mt-0.5 size-4 shrink-0",
              isPast ? "text-muted-foreground" : "text-primary"
            )}
            aria-hidden="true"
          />
          <span>{formatEventDateTime(event.eventDate)}</span>
        </p>
        <p className="flex items-start gap-2 text-muted-foreground">
          <MapPin
            className={cn(
              "mt-0.5 size-4 shrink-0",
              isPast ? "text-muted-foreground" : "text-primary"
            )}
            aria-hidden="true"
          />
          <span className="line-clamp-2 break-words" title={location}>
            {location}
          </span>
        </p>
        {joinedDate ? (
          <p className="mt-1 flex items-start gap-2 border-t border-border/60 pt-2.5 text-xs leading-5 text-muted-foreground">
            <CalendarCheck2
              className={cn(
                "mt-0.5 size-3.5 shrink-0",
                isPast ? "text-muted-foreground" : "text-primary/80"
              )}
              aria-hidden="true"
            />
            <span>Joined on {joinedDate}</span>
          </p>
        ) : null}
      </CardContent>

      <CardFooter className="mt-auto justify-end border-t border-border/70 bg-muted/40 px-3 py-2.5">
        <Link
          href={eventHref}
          aria-label={`View event: ${title}`}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "h-8 gap-1 rounded-lg px-3 text-sm font-medium text-primary hover:bg-primary/10 hover:text-primary",
            FOCUS_RING
          )}
        >
          View Event
          <ArrowUpRight
            className="size-4 motion-safe:transition-transform motion-safe:group-hover/card:translate-x-0.5 motion-safe:group-hover/card:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
      </CardFooter>
    </Card>
  );
}
