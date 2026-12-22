import { Skeleton } from "@/components/ui/skeleton";

export function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
    >
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="px-5 pt-5">
        <Skeleton className="h-6 w-4/5" />
      </div>
      <div className="space-y-2.5 px-5 pt-3 pb-5">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-5 w-2/3" />
      </div>
      <div className="flex justify-end border-t border-border/70 bg-muted/40 px-3 py-2.5">
        <Skeleton className="h-8 w-28 rounded-lg" />
      </div>
    </div>
  );
}
