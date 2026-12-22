import { Suspense } from "react";

import { CommunityGallery } from "@/components/home/community-gallery";
import { FeatureSection } from "@/components/home/feature-section";
import { HeroSection } from "@/components/home/hero-section";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { UpcomingEventsSkeleton } from "@/components/home/upcoming-events-skeleton";
import { UpcomingEventsSection } from "@/components/home/upcoming-events-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeatureSection />
      <Suspense fallback={<UpcomingEventsSkeleton />}>
        <UpcomingEventsSection />
      </Suspense>
      <CommunityGallery />
      <NewsletterSection />
    </>
  );
}
