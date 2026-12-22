import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { buildEventsHref, type EventsQuery } from "@/lib/events-query";
import { cn } from "@/lib/utils";
import type { Pagination } from "@/types/event";

const PAGINATION_BUTTON_CLASS =
  "h-10 gap-1.5 rounded-xl bg-card px-4 text-sm font-semibold";

interface EventsPaginationProps {
  query: EventsQuery;
  pagination: Pagination;
}

export function EventsPagination({
  query,
  pagination,
}: EventsPaginationProps) {
  if (pagination.totalPages <= 1) return null;

  const { page, totalPages } = pagination;
  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  const previousHref = buildEventsHref({
    ...query,
    page: Math.max(1, page - 1),
  });
  const nextHref = buildEventsHref({
    ...query,
    page: Math.min(totalPages, page + 1),
  });

  return (
    <nav
      aria-label="Event pagination"
      className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-border/70 pt-6 sm:flex-row"
    >
      <p className="order-2 text-sm text-muted-foreground sm:order-1">
        Page <span className="font-semibold text-foreground">{page}</span> of{" "}
        {totalPages}
      </p>

      <div className="order-1 flex w-full items-center justify-between gap-3 sm:order-2 sm:w-auto">
        {hasPrevious ? (
          <Link
            href={previousHref}
            rel="prev"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              PAGINATION_BUTTON_CLASS
            )}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              PAGINATION_BUTTON_CLASS,
              "pointer-events-none opacity-50"
            )}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Previous
          </span>
        )}

        {hasNext ? (
          <Link
            href={nextHref}
            rel="next"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              PAGINATION_BUTTON_CLASS
            )}
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              PAGINATION_BUTTON_CLASS,
              "pointer-events-none opacity-50"
            )}
          >
            Next
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
