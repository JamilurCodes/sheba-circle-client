import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EventsInvalidQueryProps {
  errors: string[];
}

export function EventsInvalidQuery({ errors }: EventsInvalidQueryProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-destructive/35 bg-card px-6 py-12 text-center sm:py-14"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <TriangleAlert className="size-6" aria-hidden="true" />
      </span>

      <div className="max-w-lg space-y-2">
        <h2 className="font-heading text-2xl font-semibold text-balance">
          We couldn&apos;t use these filters
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Some values in the address bar aren&apos;t valid for event discovery.
          Check the details below, or reset to browse all upcoming events.
        </p>
      </div>

      <ul className="max-w-xl list-disc space-y-1.5 rounded-xl border border-border/70 bg-muted/50 px-5 py-3.5 text-left text-sm leading-6 text-muted-foreground marker:text-destructive">
        {errors.map((error, index) => (
          <li key={index}>{error}</li>
        ))}
      </ul>

      <Link
        href="/events"
        className={cn(
          buttonVariants({ size: "lg" }),
          "h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
        )}
      >
        <RotateCcw className="size-4" aria-hidden="true" />
        Clear filters
      </Link>
    </div>
  );
}
