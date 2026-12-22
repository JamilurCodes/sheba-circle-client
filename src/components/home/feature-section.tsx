import { CalendarHeart, Compass, Users, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface Feature {
  title: string;
  description: string;
  icon: LucideIcon;
  iconClassName: string;
}

const FEATURES: readonly Feature[] = [
  {
    title: "Discover Local Opportunities",
    description:
      "Find community-service events near you, from tree-planting drives to donation hubs, all gathered in one easy place.",
    icon: Compass,
    iconClassName: "bg-primary/10 text-primary",
  },
  {
    title: "Join Meaningful Events",
    description:
      "Save your spot at events that matter to you, show up with neighbours, and spend your time on causes you care about.",
    icon: CalendarHeart,
    iconClassName: "bg-event-plantation/15 text-event-plantation",
  },
  {
    title: "Stay Connected With Your Community",
    description:
      "Keep track of the events you have joined and stay close to the people and places that make your neighbourhood stronger.",
    icon: Users,
    iconClassName: "bg-event-awareness/15 text-event-awareness",
  },
];

export function FeatureSection() {
  return (
    <section
      aria-labelledby="features-heading"
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          What you can do
        </p>
        <h2
          id="features-heading"
          className="mt-3 text-3xl font-semibold text-balance sm:text-4xl"
        >
          Everything a kinder neighbourhood needs
        </h2>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Sheba Circle keeps community service simple: find something worth
          showing up for, join in, and stay close to the people who care.
        </p>
      </div>

      <ul className="mt-10 grid gap-5 md:grid-cols-3 lg:gap-6">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <li key={feature.title} className="h-full">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-card p-6 shadow-sm ring-1 ring-foreground/10 transition-[box-shadow,translate] duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-7">
                <span
                  aria-hidden="true"
                  className="absolute top-5 right-6 font-heading text-4xl leading-none font-semibold text-foreground/[0.07]"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span
                  className={cn(
                    "flex size-12 items-center justify-center rounded-2xl",
                    feature.iconClassName
                  )}
                >
                  <Icon className="size-5" strokeWidth={1.9} aria-hidden="true" />
                </span>

                <h3 className="mt-5 pr-8 font-heading text-xl leading-snug font-semibold">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                  {feature.description}
                </p>

                <span
                  aria-hidden="true"
                  className="mt-6 block h-1 w-10 rounded-full bg-brand-accent motion-safe:transition-[width] motion-safe:duration-300 motion-safe:group-hover:w-16"
                />
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
