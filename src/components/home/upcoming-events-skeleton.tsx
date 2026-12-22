import { EventCardSkeleton } from "@/components/events/event-card-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export function UpcomingEventsSkeleton() {
  return (
    <section
      aria-labelledby="upcoming-events-heading"
      aria-busy="true"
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
              Real events shared by neighbours and organisers in the Sheba Circle
              community.
            </p>
          </div>

          <Skeleton aria-hidden="true" className="h-10 w-36 shrink-0 rounded-xl" />
        </div>

        <p role="status" className="sr-only">
          Loading upcoming events…
        </p>

        <ul
          aria-hidden="true"
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <li key={index} className="h-full">
              <EventCardSkeleton />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
