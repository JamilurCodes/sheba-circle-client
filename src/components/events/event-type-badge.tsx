import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { EventType } from "@/types/event";

export const EVENT_TYPE_DOT_STYLES: Record<EventType, string> = {
  Cleanup: "bg-event-cleanup",
  Plantation: "bg-event-plantation",
  Donation: "bg-event-donation",
  "Clothes Distribution": "bg-event-clothes",
  "Food Distribution": "bg-event-food",
  Awareness: "bg-event-awareness",
  Other: "bg-event-other",
};

interface EventTypeBadgeProps {
  eventType: EventType;
  className?: string;
}

export function EventTypeBadge({ eventType, className }: EventTypeBadgeProps) {
  const dotStyle =
    EVENT_TYPE_DOT_STYLES[eventType] ?? "bg-muted-foreground";

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 gap-1.5 border-foreground/10 bg-background/95 px-2.5 text-[0.7rem] font-semibold tracking-wide text-foreground shadow-sm backdrop-blur-sm",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-1.5 rounded-full", dotStyle)}
      />
      {eventType}
    </Badge>
  );
}
