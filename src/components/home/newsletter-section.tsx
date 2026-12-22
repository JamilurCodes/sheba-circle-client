import Link from "next/link";
import { ArrowRight, CalendarPlus, Mail } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function NewsletterSection() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24"
    >
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-brand-deep px-6 py-12 text-brand-deep-foreground shadow-xl shadow-primary/10 sm:px-10 lg:px-14 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 -z-10 size-80 rounded-full bg-brand-accent/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 -z-10 size-80 rounded-full bg-primary/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-8 right-10 -z-10 hidden size-28 rounded-full border border-brand-accent/25 lg:block"
        />

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14">
          <div>
            <p className="inline-flex items-center rounded-full border border-brand-accent/35 bg-brand-accent/10 px-3 py-1 text-xs font-semibold tracking-[0.16em] text-brand-accent uppercase">
              Be part of the circle
            </p>
            <h2
              id="cta-heading"
              className="mt-4 text-3xl font-semibold text-balance sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
            >
              Ready to make your neighbourhood a little stronger?
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-brand-deep-foreground/80">
              Find an upcoming event to join, or start one of your own and
              invite your neighbours to show up with you. Every small action
              adds up.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/events"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-12 gap-2 rounded-xl bg-brand-accent px-5 text-sm font-semibold text-brand-accent-foreground shadow-lg shadow-black/10 hover:bg-brand-accent/90 focus-visible:border-brand-accent focus-visible:ring-brand-accent/60"
                )}
              >
                Browse Upcoming Events
                <ArrowRight
                  className="size-4 motion-safe:transition-transform motion-safe:group-hover/button:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/create-event"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 gap-2 rounded-xl border-brand-deep-foreground/25 bg-transparent px-5 text-sm font-semibold text-brand-deep-foreground hover:bg-brand-deep-foreground/10 hover:text-brand-deep-foreground focus-visible:border-brand-accent focus-visible:ring-brand-accent/60 dark:border-brand-deep-foreground/25 dark:bg-transparent dark:hover:bg-brand-deep-foreground/10"
                )}
              >
                <CalendarPlus className="size-4" aria-hidden="true" />
                Create an Event
              </Link>
            </div>
          </div>

          <aside
            aria-labelledby="newsletter-heading"
            className="rounded-2xl border border-brand-deep-foreground/15 bg-brand-deep-foreground/[0.06] p-6 sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-accent/15 text-brand-accent">
                <Mail className="size-5" aria-hidden="true" />
              </span>
              <span className="rounded-full border border-brand-accent/35 bg-brand-accent/10 px-2.5 py-1 text-[0.68rem] font-semibold tracking-[0.14em] text-brand-accent uppercase">
                Coming soon
              </span>
            </div>

            <h3
              id="newsletter-heading"
              className="mt-5 font-heading text-xl font-semibold"
            >
              Community newsletter
            </h3>
            <p className="mt-2 text-sm leading-6 text-brand-deep-foreground/80">
              A monthly round-up of upcoming events and community stories is on
              its way.
            </p>
            <p className="mt-4 rounded-xl border border-brand-deep-foreground/10 bg-brand-deep-foreground/5 px-3.5 py-3 text-xs leading-5 text-brand-deep-foreground/75">
              We&apos;re not collecting email addresses yet. In the meantime,
              the events page is the best place to see what&apos;s coming up.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
