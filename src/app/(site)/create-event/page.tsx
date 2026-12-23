import type { Metadata } from "next";
import { Suspense } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { EventForm } from "@/components/events/event-form";

export const metadata: Metadata = {
  title: "Create Event",
  description:
    "Host a community-service event on Sheba Circle. Share the details, add a photo, and invite neighbours to show up for a cause close to your heart.",
};

const LISTING_TIPS = [
  "Lead with a clear, specific title so people know what to expect.",
  "Describe the activity, what to bring, and how volunteers will take part.",
  "Share a recognisable meeting point and a realistic future time.",
  "Use a publicly accessible image link so your card stands out.",
] as const;

const GOOD_TO_KNOW = [
  "Events must be scheduled in the future to appear on Upcoming Events.",
  "The category helps neighbours find the causes they care about most.",
  "Your profile name and email are attached automatically as the organiser.",
] as const;

async function DevelopmentBulkImporterSlot() {
  if (process.env.NODE_ENV !== "development") return null;

  const { DevelopmentBulkEventImporter } = await import(
    "@/components/events/development-bulk-event-importer"
  );
  return <DevelopmentBulkEventImporter />;
}

export default function CreateEventPage() {
  return (
    <>
      <section
        aria-labelledby="create-event-heading"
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
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-xs font-semibold tracking-[0.14em] text-primary uppercase shadow-sm">
              <CalendarPlus className="size-3.5" aria-hidden="true" />
              Host an event
            </p>

            <h1
              id="create-event-heading"
              className="mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
            >
              Create an event.{" "}
              <span className="text-primary">Gather your community.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              From a neighbourhood cleanup to a winter clothes drive, share the
              details of your next community-service activity and invite others
              to show up alongside you.
            </p>

            <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground sm:items-center">
              <Sparkles
                className="mt-0.5 size-3.5 shrink-0 text-brand-accent-foreground sm:mt-0 dark:text-brand-accent"
                aria-hidden="true"
              />
              <span>
                Your event goes live on Upcoming Events as soon as you publish
                it.
              </span>
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="create-event-form-heading"
        className="relative mx-auto -mt-12 w-full max-w-7xl px-4 pb-16 sm:-mt-14 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24"
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-8">
          <div className="min-w-0 space-y-6">
            <EventForm />
            {process.env.NODE_ENV === "development" ? (
              <Suspense fallback={null}>
                <DevelopmentBulkImporterSlot />
              </Suspense>
            ) : null}
          </div>

          <aside
            aria-label="Tips for creating an event"
            className="grid gap-5 sm:grid-cols-2 lg:sticky lg:top-24 lg:grid-cols-1"
          >
            <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand-accent/80 text-brand-accent-foreground">
                <Lightbulb className="size-4.5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-heading text-xl font-semibold">
                Make a strong listing
              </h2>
              <ul className="mt-4 space-y-3">
                {LISTING_TIPS.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground"
                  >
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm shadow-primary/5 sm:p-6">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="size-4.5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-heading text-xl font-semibold">
                Good to know
              </h2>
              <ul className="mt-4 space-y-3">
                {GOOD_TO_KNOW.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand-accent-foreground/70 dark:bg-brand-accent"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
