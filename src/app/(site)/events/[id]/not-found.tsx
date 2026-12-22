import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CalendarX2, Home } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Event not found",
  description:
    "We couldn't find that event on Sheba Circle. Browse upcoming events to find another way to help.",
};

export default function EventNotFound() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-20">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center sm:py-16">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <CalendarX2 className="size-6" aria-hidden="true" />
        </span>

        <div className="max-w-lg space-y-2">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            Event not found
          </p>
          <h1 className="font-heading text-2xl font-semibold text-balance sm:text-3xl">
            We couldn&apos;t find that event
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            The event may have been removed, or the link might be incorrect.
            Explore upcoming events to find another way to make a difference.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/events"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
            )}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Upcoming Events
          </Link>
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-10 gap-2 rounded-xl bg-card px-4 text-sm font-semibold"
            )}
          >
            <Home className="size-4" aria-hidden="true" />
            Go to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
