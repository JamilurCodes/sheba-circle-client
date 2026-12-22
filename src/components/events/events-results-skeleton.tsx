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

      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-56" />
        <Skeleton className="hidden h-6 w-32 rounded-full sm:block" />
      </div>

      <ul
        aria-hidden="true"
        className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: count }).map((_, index) => (
          <li
            key={index}
            className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
          >
            <Skeleton className="aspect-[16/10] w-full rounded-none" />
            <div className="space-y-3 p-5">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex justify-end border-t border-border/70 pt-4">
                <Skeleton className="h-7 w-28 rounded-lg" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
