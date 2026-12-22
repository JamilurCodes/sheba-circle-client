import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";

import { EventThumbnail } from "@/components/events/event-thumbnail";
import { EventTypeBadge } from "@/components/events/event-type-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatEventDate } from "@/lib/event-format";
import { cn } from "@/lib/utils";
import type { EventRecord } from "@/types/event";

const FOCUS_RING =
  "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

interface EventCardProps {
  event: EventRecord;
  className?: string;
}

export function EventCard({ event, className }: EventCardProps) {
  const eventHref = `/events/${encodeURIComponent(event._id)}`;
  const location = event.location?.trim() || "Location to be announced";

  return (
    <Card
      className={cn(
        "group/card h-full gap-0 overflow-hidden rounded-2xl py-0 ring-1 ring-foreground/10 transition-[box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        className
      )}
    >
      <div className="relative">
        <EventThumbnail
          src={event.imageUrl}
          alt={`${event.title} — event photo`}
          className="aspect-[16/10] w-full"
        />
        <EventTypeBadge
          eventType={event.eventType}
          className="absolute top-3 left-3 z-10"
        />
      </div>

      <CardHeader className="px-5 pt-5">
        <CardTitle
          className="line-clamp-2 text-lg leading-snug font-semibold"
          title={event.title}
        >
          <Link
            href={eventHref}
            className={cn(
              "rounded-sm transition-colors group-hover/card:text-primary",
              FOCUS_RING
            )}
          >
            {event.title}
          </Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-2.5 px-5 pt-3 pb-5 text-sm">
        <p className="flex items-start gap-2 text-foreground">
          <CalendarDays
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>{formatEventDate(event.eventDate)}</span>
        </p>
        <p className="flex items-start gap-2 text-muted-foreground">
          <MapPin
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span className="line-clamp-1" title={location}>
            {location}
          </span>
        </p>
      </CardContent>

      <CardFooter className="mt-auto justify-end border-t border-border/70 bg-muted/40 px-3 py-2.5">
        <Link
          href={eventHref}
          aria-label={`View event: ${event.title}`}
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
