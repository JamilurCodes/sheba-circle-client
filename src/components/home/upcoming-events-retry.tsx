"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function UpcomingEventsRetry() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="h-10 gap-2 rounded-xl px-4 text-sm font-semibold"
      disabled={isPending}
      onClick={() => startTransition(() => router.refresh())}
    >
      <RefreshCw
        className={cn(
          "size-4",
          isPending && "animate-spin motion-reduce:animate-none"
        )}
        aria-hidden="true"
      />
      {isPending ? "Trying again…" : "Try again"}
    </Button>
  );
}
