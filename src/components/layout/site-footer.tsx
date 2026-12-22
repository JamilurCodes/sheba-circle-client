import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import {
  ACCOUNT_NAV_ITEMS,
  PUBLIC_NAV_ITEMS,
} from "@/components/layout/navigation";

const footerLinkClass =
  "inline-flex w-fit rounded-sm text-sm text-brand-deep-foreground/75 transition-colors hover:text-brand-deep-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand-accent/60";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-auto overflow-hidden bg-brand-deep text-brand-deep-foreground">
      <div
        aria-hidden="true"
        className="h-1 w-full bg-linear-to-r from-primary via-brand-accent to-primary"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand-accent/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 size-80 rounded-full bg-primary/20 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-12 lg:px-8 lg:py-16">
        <div className="max-w-md space-y-4">
          <Logo tone="inverse" />
          <p className="text-sm leading-6 text-brand-deep-foreground/75">
            Sheba Circle brings neighbours and local causes together. Discover
            community-service events, join in with one click, and help good work
            happen close to home.
          </p>
          <p className="inline-flex items-center rounded-full border border-brand-accent/30 bg-brand-accent/10 px-3 py-1 text-xs font-medium tracking-[0.16em] text-brand-accent uppercase">
            Community service, close to home
          </p>
          <div className="flex items-center gap-2 pt-1">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Sheba Circle on X"
              title="Sheba Circle on X"
              className="inline-flex size-9 items-center justify-center rounded-full border border-brand-deep-foreground/15 bg-brand-deep-foreground/5 text-brand-deep-foreground/80 transition-colors hover:border-brand-accent/60 hover:bg-brand-accent/15 hover:text-brand-deep-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand-accent/60"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-4"
                fill="currentColor"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
              </svg>
            </a>
          </div>
        </div>

        <nav aria-label="Explore" className="space-y-4">
          <h2 className="font-heading text-base font-medium text-brand-deep-foreground">
            Explore
          </h2>
          <ul className="space-y-2.5">
            {PUBLIC_NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={footerLinkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Get involved" className="space-y-4">
          <h2 className="font-heading text-base font-medium text-brand-deep-foreground">
            Get involved
          </h2>
          <ul className="space-y-2.5">
            {ACCOUNT_NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={footerLinkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="relative border-t border-brand-deep-foreground/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-brand-deep-foreground/70 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {year} Sheba Circle. All rights reserved.</p>
          <p>Built for stronger, kinder neighbourhoods.</p>
        </div>
      </div>
    </footer>
  );
}
