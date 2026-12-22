import Image from "next/image";
import {
  ChevronDown,
  Megaphone,
  Shirt,
  TreePine,
  Trash2,
  UtensilsCrossed,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

interface GalleryItem {
  src: string;
  alt: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

interface PhotoCredit {
  title: string;
  creator: string;
  license: string;
  href: string;
}

const GALLERY_ITEMS: readonly GalleryItem[] = [
  {
    src: "/images/community/gallery-plantation.jpg",
    alt: "Volunteers carry young tree saplings across a grassy field during a community planting day.",
    label: "Tree plantation",
    description: "Saplings finding new homes across neighbourhood fields.",
    icon: TreePine,
  },
  {
    src: "/images/community/gallery-cleanup.jpg",
    alt: "A team of volunteers in high-visibility vests clears litter from a neighbourhood street.",
    label: "Neighbourhood cleanup",
    description: "Neighbours turning shared streets back into places to be proud of.",
    icon: Trash2,
  },
  {
    src: "/images/community/gallery-food.jpg",
    alt: "Volunteers in masks and gloves hand packed food parcels to children and families waiting in line.",
    label: "Food distribution",
    description: "Packed meals passed hand to hand with dignity and care.",
    icon: UtensilsCrossed,
  },
  {
    src: "/images/community/gallery-clothes.jpg",
    alt: "Women hold up folded winter clothes during a community clothing distribution drive.",
    label: "Clothes distribution",
    description: "Warm layers shared with families through the colder months.",
    icon: Shirt,
  },
  {
    src: "/images/community/gallery-awareness.jpg",
    alt: "Community partners talk around a table beneath a poster that reads We Are Making a Difference.",
    label: "Awareness & outreach",
    description: "Local groups planning how to reach more people together.",
    icon: Megaphone,
  },
  {
    src: "/images/community/gallery-volunteering.jpg",
    alt: "Volunteers open boxes of donated supplies during a community relief effort.",
    label: "Volunteer teams",
    description: "Ordinary people showing up and making a busy day feel lighter.",
    icon: UsersRound,
  },
];

const PHOTO_CREDITS: readonly PhotoCredit[] = [
  {
    title: "Volunteer planting",
    creator: "Joshua Tree National Park (NPS)",
    license: "Public domain",
    href: "https://commons.wikimedia.org/wiki/File:Volunteer_planting_(55066598612).jpg",
  },
  {
    title: "Volunteers planting",
    creator: "Joshua Tree National Park (NPS)",
    license: "Public domain",
    href: "https://commons.wikimedia.org/wiki/File:Volunteers_planting_(55066598042).jpg",
  },
  {
    title: "Walmart volunteers planting trees",
    creator: "U.S. Fish and Wildlife Service / DPLA",
    license: "Public domain",
    href: "https://commons.wikimedia.org/wiki/File:Walmart_volunteers_planting_trees_-_DPLA_-_072cbd0ae599f5a9edb4433beb047c76.jpg",
  },
  {
    title: "Cleanup exercise in Ghana 4",
    creator: "Esthee2010",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Cleanup_exercise_in_Ghana_4.jpg",
  },
  {
    title: "Ready Food Box Distribution Program",
    creator: "ONE SKY FAMILY FOUNDATION",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Ready_Food_Box_Distribution_Program_.jpg",
  },
  {
    title: "Distribution of winter clothing by Needy Foundation",
    creator: "Makhan1971",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Distribution_of_winter_clothing_by_Needy_Foundation.jpg",
  },
  {
    title: "FEMA - 38281 - CR Community Based outreach with Urban League",
    creator: "George Armstrong / FEMA",
    license: "Public domain",
    href: "https://commons.wikimedia.org/wiki/File:FEMA_-_38281_-_CR_Community_Based_outreach_with_Urban_League.jpg",
  },
  {
    title: "Sorting donations for Grenfell Tower fire victims",
    creator: "ChiralJon",
    license: "CC BY 2.0",
    href: "https://commons.wikimedia.org/wiki/File:Sorting_donations_for_Grenfell_Tower_fire_victims.jpg",
  },
];

export function CommunityGallery() {
  return (
    <section
      aria-labelledby="gallery-heading"
      className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            In the neighbourhood
          </p>
          <h2
            id="gallery-heading"
            className="mt-3 text-3xl font-semibold text-balance sm:text-4xl"
          >
            Small acts, real impact
          </h2>
        </div>
        <p className="max-w-md text-sm leading-6 text-muted-foreground lg:text-right">
          A look at the spirit of community service — the work neighbours take
          on together, from planting drives to food and clothing distributions.
        </p>
      </div>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {GALLERY_ITEMS.map((item) => {
          const Icon = item.icon;

          return (
            <li key={item.src} className="h-full">
              <figure className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-foreground/10">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                    className="object-cover object-center motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.04]"
                  />
                </div>
                <figcaption className="flex flex-1 items-start gap-3 px-4 py-4 sm:px-5">
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-heading text-base leading-snug font-semibold">
                      {item.label}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>

      <details className="group mt-8 rounded-2xl border border-border/70 bg-card/60 px-4 py-3 text-sm sm:px-5">
        <summary className="cursor-pointer list-none rounded-sm text-xs font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <ChevronDown
              className="size-3.5 transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
            Photo credits &amp; licenses
          </span>
        </summary>
        <ul className="mt-3 grid gap-2 text-xs leading-5 text-muted-foreground sm:grid-cols-2">
          {PHOTO_CREDITS.map((credit) => (
            <li key={credit.href}>
              &ldquo;{credit.title}&rdquo; by {credit.creator} —{" "}
              <a
                href={credit.href}
                target="_blank"
                rel="noreferrer noopener"
                className="rounded-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {credit.license}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
