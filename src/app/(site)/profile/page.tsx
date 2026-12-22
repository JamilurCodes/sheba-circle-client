import type { Metadata } from "next";
import { Sparkles, UserRound } from "lucide-react";

import { ProfileClient } from "@/components/profile/profile-client";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "View and update your Sheba Circle profile, including your display name and profile photo.",
};

export default function ProfilePage() {
  return (
    <>
      <section
        aria-labelledby="profile-heading"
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
              <UserRound className="size-3.5" aria-hidden="true" />
              Your account
            </p>

            <h1
              id="profile-heading"
              className="mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
            >
              Your profile.{" "}
              <span className="text-primary">Your place in the circle.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Keep your name and photo up to date so organisers and neighbours
              recognise you when you show up for a cause.
            </p>

            <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground sm:items-center">
              <Sparkles
                className="mt-0.5 size-3.5 shrink-0 text-brand-accent-foreground sm:mt-0 dark:text-brand-accent"
                aria-hidden="true"
              />
              <span>
                Your email address is managed securely and can&apos;t be changed
                from this page.
              </span>
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="profile-content-heading"
        className="relative mx-auto -mt-12 w-full max-w-7xl px-4 pb-16 sm:-mt-14 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24"
      >
        <h2 id="profile-content-heading" className="sr-only">
          Profile details and settings
        </h2>

        <ProfileClient />
      </section>
    </>
  );
}
