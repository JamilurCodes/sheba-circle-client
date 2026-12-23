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
    alt: "Young volunteers crouch in the soil to plant a sapling at Bahadurpur High School in Barisal.",
    label: "Tree plantation",
    description: "Saplings finding new homes across neighbourhood fields.",
    icon: TreePine,
  },
  {
    src: "/images/community/gallery-cleanup.jpg",
    alt: "Volunteers in white shirts gather litter into sacks during a community cleanup drive in Bangladesh.",
    label: "Neighbourhood cleanup",
    description: "Neighbours turning shared streets back into places to be proud of.",
    icon: Trash2,
  },
  {
    src: "/images/community/gallery-food.jpg",
    alt: "A woman in a red scarf receives a bag of food supplies from masked volunteers across an outdoor table.",
    label: "Food distribution",
    description: "Packed meals passed hand to hand with dignity and care.",
    icon: UtensilsCrossed,
  },
  {
    src: "/images/community/gallery-clothes.jpg",
    alt: "Volunteers hand folded blankets from tables piled high with quilts during a winter distribution drive.",
    label: "Clothes distribution",
    description: "Warm layers shared with families through the colder months.",
    icon: Shirt,
  },
  {
    src: "/images/community/gallery-awareness.jpg",
    alt: "A health worker in a patterned headscarf writes in a register at a maternal health camp while two women sit beside her.",
    label: "Awareness & outreach",
    description: "Local groups planning how to reach more people together.",
    icon: Megaphone,
  },
  {
    src: "/images/community/gallery-volunteering.jpg",
    alt: "Volunteers in blue vests and face masks gather for a group photo at a relief distribution programme in Sylhet.",
    label: "Volunteer teams",
    description: "Ordinary people showing up and making a busy day feel lighter.",
    icon: UsersRound,
  },
];

const PHOTO_CREDITS: readonly PhotoCredit[] = [
  {
    title: "Tree planting on the bank of Parbati Charan Dighi",
    creator: "Sobahansir",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:%E0%A6%AA%E0%A6%BE%E0%A6%B0%E0%A7%8D%E0%A6%AC%E0%A6%A4%E0%A7%80%E0%A6%9A%E0%A6%B0%E0%A6%A3_%E0%A6%A6%E0%A7%80%E0%A6%98%E0%A6%BF%E0%A6%B0_%E0%A6%AA%E0%A6%BE%E0%A6%A1%E0%A6%BC%E0%A7%87_%E0%A6%AC%E0%A7%83%E0%A6%95%E0%A7%8D%E0%A6%B7%E0%A6%B0%E0%A7%8B%E0%A6%AA%E0%A6%A3.jpg",
  },
  {
    title:
      "Saint Martin's Island Cleanup Drive By Ministry Of Environment 2025-02-12 (PID-0003540)",
    creator: "Press Information Department",
    license: "Public domain",
    href: "https://commons.wikimedia.org/wiki/File:Saint_Martin%27s_Island_Cleanup_Drive_By_Ministry_Of_Environment_2025-02-12_(PID-0003540).jpg",
  },
  {
    title:
      "Tree planting, Palash Adhikary, Nirab Adhikary, Nitish Adhikary, Bahadurpur High School, Agailjhara, Barisal",
    creator: "Nirab Adhikary 2017",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:%E0%A6%AC%E0%A7%83%E0%A6%95%E0%A7%8D%E0%A6%B7_%E0%A6%B0%E0%A7%8B%E0%A6%AA%E0%A6%A3,_Palash_Adhikary,_Nirab_Adhikary_Nitish_Adhikary,_Bahadurpur_High_School,_Agailjhara,_Barisal.jpg",
  },
  {
    title: "Let's Do It! Bangladesh 2012",
    creator: "Let's Do It! World",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Let%27s_Do_It!_Bangladesh_2012.jpg",
  },
  {
    title:
      "Food Distribution to Unemployed Poor People, Rajshahi, 2021-04-24 (PID-0029467)",
    creator: "Press Information Department",
    license: "Public domain",
    href: "https://commons.wikimedia.org/wiki/File:Food_Distribution_to_Unemployed_Poor_People,_Rajshahi,_2021-04-24_(PID-0029467).jpg",
  },
  {
    title: "Blankets distribution by Baliati, Bangladesh",
    creator: "Belur Math, Howrah",
    license: "Public Domain Mark 1.0",
    href: "https://www.flickr.com/photos/belurmath/46847149165",
  },
  {
    title: "Health Service",
    creator: "Koushikroy14",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:Health_Service.jpg",
  },
  {
    title: "BCYSA Sylhet Program",
    creator: "AbuSayeed",
    license: "CC BY-SA 4.0",
    href: "https://commons.wikimedia.org/wiki/File:BCYSA_Sylhet_Program.jpg",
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
