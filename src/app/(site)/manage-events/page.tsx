import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarPlus,
  ClipboardList,
  Sparkles,
} from "lucide-react";

import { ManageEvents } from "@/components/events/manage-events";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Manage Events",
  description:
    "Review, edit, and remove the community-service events you have created on Sheba Circle.",
};

export default function ManageEventsPage() {
  return (
    <>
      <section
        aria-labelledby="manage-events-heading"
        className="relative isolate overflow-hidden border-b border-border/70 bg-secondary/35"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -top-28 -right-20 size-[26rem] rounded-full bg-accent/60 blur-3xl" />
          <div className="absolute top-1/2 -left-32 size-80 rounded-full bg-primary/10 blur-3xl" />
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 pt-12 pb-24 sm:px-6 sm:pt-16 sm:pb-28 lg:px-8 lg:pt-20 lg:pb-32">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-xs font-semibold tracking-[0.14em] text-primary uppercase shadow-sm">
                <ClipboardList className="size-3.5" aria-hidden="true" />
                Organiser dashboard
              </p>

              <h1
                id="manage-events-heading"
                className="mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
              >
                Manage <span className="text-primary">Your Events</span>
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Review every event you have shared with the Sheba Circle
                community. Update details, keep listings accurate, or remove
                events that are no longer taking place.
              </p>

              <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground sm:items-center">
                <Sparkles
                  className="mt-0.5 size-3.5 shrink-0 text-brand-accent-foreground sm:mt-0 dark:text-brand-accent"
                  aria-hidden="true"
                />
                <span>
                  Past and upcoming events are both kept here for your records.
                </span>
              </p>
            </div>

            <Link
              href="/create-event"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 w-full shrink-0 gap-2 rounded-xl px-5 text-sm font-semibold shadow-lg shadow-primary/20 sm:w-auto"
              )}
            >
              <CalendarPlus className="size-4" aria-hidden="true" />
              Create Event
            </Link>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="managed-events-heading"
        className="relative mx-auto -mt-12 w-full max-w-7xl px-4 pb-16 sm:-mt-14 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24"
      >
        <h2 id="managed-events-heading" className="sr-only">
          Your managed events
        </h2>

        <ManageEvents />
      </section>
    </>
  );
}
