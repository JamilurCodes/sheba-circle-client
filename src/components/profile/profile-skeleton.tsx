import { Skeleton } from "@/components/ui/skeleton";

interface ProfileContentSkeletonProps {
  announce?: boolean;
}

export function ProfileContentSkeleton({
  announce = true,
}: ProfileContentSkeletonProps) {
  return (
    <div
      aria-busy="true"
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start lg:gap-8"
    >
      {announce ? (
        <p role="status" className="sr-only">
          Loading your profile…
        </p>
      ) : null}

      <section
        aria-hidden="true"
        className="order-2 rounded-2xl border border-border/70 bg-card p-5 shadow-lg shadow-primary/5 sm:p-7 lg:order-1"
      >
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-2 h-8 w-56 max-w-full" />
        <div className="mt-3 space-y-2">
          <Skeleton className="h-4 w-full max-w-xl" />
          <Skeleton className="h-4 w-3/4 max-w-md" />
        </div>

        <div className="mt-6 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-10" />
            </div>
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-4 w-full max-w-md" />
          </div>

          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-11 w-full rounded-xl" />
            <Skeleton className="h-4 w-full max-w-lg" />
          </div>

          <div className="flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <Skeleton className="h-3 w-64 max-w-full" />
              <Skeleton className="h-3 w-44" />
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Skeleton className="h-11 w-full rounded-xl sm:w-24" />
              <Skeleton className="h-11 w-full rounded-xl sm:w-36" />
            </div>
          </div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="order-1 flex flex-col gap-5 lg:sticky lg:top-24 lg:order-2"
      >
        <section className="overflow-hidden rounded-2xl bg-card shadow-lg shadow-primary/5 ring-1 ring-foreground/10">
          <div className="border-b border-border/70 bg-secondary/35 px-5 py-6">
            <Skeleton className="mx-auto h-3 w-28" />
            <Skeleton className="mx-auto mt-4 size-24 rounded-full sm:size-28" />
            <Skeleton className="mx-auto mt-3 h-3 w-44 max-w-full" />
            <div className="mt-3 flex flex-col items-center gap-2">
              <Skeleton className="h-7 w-44 max-w-full" />
              <Skeleton className="h-4 w-52 max-w-full" />
              <Skeleton className="h-6 w-32 rounded-full" />
            </div>
          </div>
          <div className="border-t border-border/70 bg-muted/20 px-5 py-4">
            <Skeleton className="mx-auto h-3 w-full max-w-56" />
            <Skeleton className="mx-auto mt-1.5 h-3 w-40 max-w-full" />
          </div>
        </section>

        <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-1.5 h-6 w-44" />

          <div className="mt-4 divide-y divide-border/70">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex gap-3 py-3 first:pt-0 last:pb-0"
              >
                <Skeleton className="size-8 shrink-0 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-40 max-w-full" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 border-t border-border/70 pt-4">
            <Skeleton className="h-3 w-24" />
            <div className="mt-2 grid gap-1">
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export function ProfilePageSkeleton() {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Loading your profile…
      </p>

      <section
        aria-hidden="true"
        className="relative isolate overflow-hidden border-b border-border/70 bg-secondary/35"
      >
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-28 -right-20 size-[26rem] rounded-full bg-accent/60 blur-3xl" />
          <div className="absolute top-1/2 -left-32 size-80 rounded-full bg-primary/10 blur-3xl" />
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 pt-12 pb-24 sm:px-6 sm:pt-16 sm:pb-28 lg:px-8 lg:pt-20 lg:pb-32">
          <div className="max-w-3xl">
            <Skeleton className="h-[1.9rem] w-36 rounded-full" />
            <div className="mt-5 space-y-1">
              <Skeleton className="h-10 w-full max-w-xl sm:h-[3.15rem] lg:h-[3.95rem]" />
              <Skeleton className="h-10 w-3/4 max-w-md sm:h-[3.15rem] lg:h-[3.95rem]" />
            </div>
            <div className="mt-5 space-y-1.5">
              <Skeleton className="h-7 w-full max-w-2xl sm:h-8" />
              <Skeleton className="h-7 w-full max-w-2xl sm:h-8" />
            </div>
            <Skeleton className="mt-5 h-5 w-64 max-w-full" />
          </div>
        </div>
      </section>

      <section
        aria-hidden="true"
        className="relative mx-auto -mt-12 w-full max-w-7xl px-4 pb-16 sm:-mt-14 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24"
      >
        <ProfileContentSkeleton announce={false} />
      </section>
    </div>
  );
}
