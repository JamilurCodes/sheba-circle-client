import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarPlus,
  HeartHandshake,
  Sparkles,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -right-24 size-120 rounded-full bg-accent/60 blur-3xl" />
        <div className="absolute top-1/2 -left-40 size-96 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-14 lg:px-8 lg:pt-20 lg:pb-24">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-xs font-semibold tracking-[0.14em] text-primary uppercase shadow-sm">
            <HeartHandshake className="size-3.5" aria-hidden="true" />
            Community service, close to home
          </p>

          <h1
            id="hero-heading"
            className="mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl xl:text-[4.25rem]"
          >
            <span className="block">Small actions.</span>{" "}
            <span className="block text-primary">Stronger communities.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Discover meaningful opportunities, meet people who care, and make a
            difference in your community.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/events"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 gap-2 rounded-xl px-5 text-sm font-semibold shadow-lg shadow-primary/20"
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
                "h-12 gap-2 rounded-xl border-border bg-card px-5 text-sm font-semibold shadow-sm hover:bg-muted"
              )}
            >
              <CalendarPlus className="size-4 text-primary" aria-hidden="true" />
              Create an Event
            </Link>
          </div>

          <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground sm:items-center">
            <Sparkles
              className="mt-0.5 size-3.5 shrink-0 text-brand-accent-foreground sm:mt-0 dark:text-brand-accent"
              aria-hidden="true"
            />
            <span>
              Free to browse. Sign in when you&apos;re ready to host or join an
              event.
            </span>
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md pb-10 sm:max-w-lg lg:max-w-none lg:pb-12">
          <div
            aria-hidden="true"
            className="absolute top-6 -right-3 hidden size-32 rounded-[2rem] border-2 border-brand-accent/70 sm:block lg:-right-4"
          />

          <div className="relative ml-auto w-[86%] sm:w-[82%]">
            <div className="relative aspect-4/5 overflow-hidden rounded-[2rem] bg-muted shadow-2xl shadow-primary/15 ring-1 ring-foreground/10">
              <Image
                src="/images/community/hero-volunteer-planting.jpg"
                alt="Schoolgirls in blue uniforms kneel together to plant a sapling on the bank of a pond."
                fill
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 34vw, (min-width: 640px) 60vw, 78vw"
                className="object-cover object-center"
              />
            </div>

            <div className="absolute top-5 -left-2 z-10 flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card/95 px-3 py-2.5 shadow-lg backdrop-blur-sm sm:top-8 sm:-left-6 sm:px-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-accent text-brand-accent-foreground">
                <HeartHandshake className="size-4" aria-hidden="true" />
              </span>
              <span className="text-xs leading-tight font-semibold text-foreground">
                Neighbours showing up
                <span className="block font-normal text-muted-foreground">
                  for their community
                </span>
              </span>
            </div>

            <div className="absolute -bottom-8 -left-5 w-[46%] overflow-hidden rounded-2xl border-4 border-background bg-muted shadow-xl sm:-bottom-10 sm:-left-8">
              <div className="relative aspect-square">
                <Image
                  src="/images/community/hero-volunteers-planting.jpg"
                  alt="Volunteers in blue hairnets and gloves fill a sack with collected waste during an island cleanup."
                  fill
                  sizes="(min-width: 1024px) 18vw, 38vw"
                  className="object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
