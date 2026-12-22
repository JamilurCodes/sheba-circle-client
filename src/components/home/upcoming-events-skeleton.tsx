import { Skeleton } from "@/components/ui/skeleton";

export function UpcomingEventsSkeleton() {
  return (
    <section
      aria-labelledby="upcoming-events-heading"
      aria-busy="true"
      className="border-y border-border/70 bg-secondary/35"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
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

        <p role="status" className="sr-only">
          Loading upcoming events…
        </p>

        <ul
          aria-hidden="true"
          className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 3 }).map((_, index) => (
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
    </section>
  );
}
