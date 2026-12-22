import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Sparkles, Ticket } from "lucide-react";

import { JoinedEvents } from "@/components/events/joined-events";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Joined Events",
  description:
    "Keep track of the community events you've joined and the moments ahead on Sheba Circle.",
};

export default function JoinedEventsPage() {
  return (
    <>
      <section
        aria-labelledby="joined-events-heading"
        className="relative isolate overflow-hidden border-b border-border/70 bg-secondary/35"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -top-28 -right-20 size-[26rem] rounded-full bg-accent/60 blur-3xl" />
          <div className="absolute top-1/2 -left-32 size-80 rounded-full bg-primary/10 blur-3xl" />
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-xs font-semibold tracking-[0.14em] text-primary uppercase shadow-sm">
                <Ticket className="size-3.5" aria-hidden="true" />
                Your events
              </p>

              <h1
                id="joined-events-heading"
                className="mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
              >
                Events You&apos;re <span className="text-primary">Part Of</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Keep track of the community events you&apos;ve joined and the
                moments ahead.
              </p>

              <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground sm:items-center">
                <Sparkles
                  className="mt-0.5 size-3.5 shrink-0 text-brand-accent-foreground sm:mt-0 dark:text-brand-accent"
                  aria-hidden="true"
                />
                <span>
                  Upcoming plans and past moments stay together here, ready
                  whenever you want to look back or plan ahead.
                </span>
              </p>
            </div>

            <Link
              href="/events"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 w-full shrink-0 gap-2 rounded-xl px-5 text-sm font-semibold shadow-lg shadow-primary/20 sm:w-auto"
              )}
            >
              <CalendarDays className="size-4" aria-hidden="true" />
              Browse Events
            </Link>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="joined-events-content-heading"
        className="relative mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
      >
        <h2 id="joined-events-content-heading" className="sr-only">
          Your joined events
        </h2>

        <JoinedEvents />
      </section>
    </>
  );
}
