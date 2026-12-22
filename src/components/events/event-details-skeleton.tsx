import { Skeleton } from "@/components/ui/skeleton";

export function EventDetailsSkeleton() {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Loading event details…
      </p>

      <div aria-hidden="true">
        <div className="relative isolate overflow-hidden border-b border-border/70 bg-secondary/35">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -top-28 -right-20 size-[26rem] rounded-full bg-accent/60 blur-3xl" />
            <div className="absolute top-1/2 -left-32 size-80 rounded-full bg-primary/10 blur-3xl" />
          </div>

          <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-10 sm:px-6 sm:pb-12 lg:px-8 lg:pt-8 lg:pb-14">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Skeleton className="h-4 w-12" />
              <Skeleton className="size-3.5 rounded-full" />
              <Skeleton className="h-4 w-28" />
              <Skeleton className="size-3.5 rounded-full" />
              <Skeleton className="h-4 w-32 max-w-[30vw]" />
            </div>

            <div className="mt-7 max-w-4xl">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-6 w-32 rounded-full" />
              </div>

              <div className="mt-4 space-y-0.5">
                <Skeleton className="h-[2.35rem] w-full max-w-3xl sm:h-[2.8rem] lg:h-[3.75rem]" />
                <Skeleton className="h-[2.35rem] w-2/3 max-w-xl sm:h-[2.8rem] lg:h-[3.75rem]" />
              </div>

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
                <Skeleton className="h-4 w-56 max-w-full" />
                <Skeleton className="h-4 w-40 max-w-full" />
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="min-w-0 space-y-6 sm:space-y-8">
              <Skeleton className="aspect-[16/10] w-full rounded-2xl sm:aspect-[16/9] sm:rounded-3xl" />

              <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-7 lg:p-8">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="mt-2 h-7 w-44 max-w-full" />
                <div className="mt-4 space-y-2.5">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-11/12" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-4 w-3/5" />
                </div>
              </div>
            </div>

            <aside className="min-w-0 lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-foreground/10">
                <div className="border-b border-border/70 bg-muted/40 px-5 py-4">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="mt-2 h-6 w-40" />
                </div>

                <div className="divide-y divide-border/70">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex gap-3 px-5 py-4">
                      <Skeleton className="size-8 shrink-0 rounded-lg" />
                      <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-3 w-16" />
                        <Skeleton className="h-4 w-32 max-w-full" />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border/70 bg-muted/25 p-5">
                  <Skeleton className="h-11 w-full rounded-xl" />
                  <Skeleton className="mt-2.5 h-4 w-2/3" />
                </div>
              </div>

              <Skeleton className="mt-3 h-10 w-full rounded-xl" />
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
