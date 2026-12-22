import { EventCardSkeleton } from "@/components/events/event-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

interface EventsResultsSkeletonProps {
  count?: number;
}

export function EventsResultsSkeleton({
  count = 6,
}: EventsResultsSkeletonProps) {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Loading upcoming events…
      </p>

      <div aria-hidden="true" className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-56" />
        <Skeleton className="hidden h-6 w-32 rounded-full sm:block" />
      </div>

      <ul
        aria-hidden="true"
        className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: count }).map((_, index) => (
          <li key={index} className="h-full">
            <EventCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
}
