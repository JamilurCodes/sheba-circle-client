"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  History,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react";

import { EventThumbnail } from "@/components/events/event-thumbnail";
import { EventTypeBadge } from "@/components/events/event-type-badge";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatEventDateTime, isEventPast } from "@/lib/event-format";
import { cn } from "@/lib/utils";
import type { EventRecord } from "@/types/event";

const FOCUS_RING =
  "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

interface ManageEventCardProps {
  event: EventRecord;
  onEdit: (event: EventRecord) => void;
  onDelete: (event: EventRecord) => void;
}

export function ManageEventCard({
  event,
  onEdit,
  onDelete,
}: ManageEventCardProps) {
  const isPast = isEventPast(event.eventDate);
  const eventHref = `/events/${encodeURIComponent(event._id)}`;
  const location = event.location?.trim() || "Location to be announced";

  return (
    <Card className="h-full gap-0 overflow-hidden rounded-2xl py-0 ring-1 ring-foreground/10 transition-shadow duration-200 hover:shadow-lg hover:shadow-primary/5">
      <div className="relative">
        <EventThumbnail
          src={event.imageUrl}
          alt={`${event.title} — event photo`}
          className="aspect-16/10 w-full"
        />
        <EventTypeBadge
          eventType={event.eventType}
          className="absolute top-3 left-3 z-10"
        />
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
          className="line-clamp-2 text-lg leading-snug font-semibold"
          title={event.title}
        >
          <Link
            href={eventHref}
            className={cn(
              "rounded-sm transition-colors hover:text-primary",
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
          <span>{formatEventDateTime(event.eventDate)}</span>
        </p>
        <p className="flex items-start gap-2 text-muted-foreground">
          <MapPin
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span className="line-clamp-2 wrap-break-word" title={location}>
            {location}
          </span>
        </p>
      </CardContent>

      <CardFooter className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/40 px-3 py-3">
        <Link
          href={eventHref}
          aria-label={`View event: ${event.title}`}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "h-9 gap-1 rounded-lg px-3 text-sm font-medium text-primary hover:bg-primary/10 hover:text-primary",
            FOCUS_RING
          )}
        >
          View Event
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            aria-label={`Edit event: ${event.title}`}
            onClick={() => onEdit(event)}
            className="h-9 gap-1.5 rounded-lg px-3 text-sm font-semibold"
          >
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            aria-label={`Delete event: ${event.title}`}
            onClick={() => onDelete(event)}
            className="h-9 gap-1.5 rounded-lg px-3 text-sm font-semibold"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Delete
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
