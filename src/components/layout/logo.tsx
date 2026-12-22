import Link from "next/link";
import { HeartHandshake } from "lucide-react";

import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  tone?: "default" | "inverse";
  className?: string;
}

export function Logo({ href = "/", tone = "default", className }: LogoProps) {
  const isInverse = tone === "inverse";

  return (
    <Link
      href={href}
      aria-label="Sheba Circle home"
      className={cn(
        "group/logo inline-flex w-fit items-center gap-2.5 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full shadow-sm motion-safe:transition-transform motion-safe:group-hover/logo:-rotate-3",
          isInverse
            ? "bg-brand-accent text-brand-accent-foreground shadow-black/10"
            : "bg-primary text-primary-foreground shadow-primary/20"
        )}
      >
        <HeartHandshake className="size-5" strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span
        className={cn(
          "font-heading text-xl font-semibold tracking-tight",
          isInverse
            ? "text-brand-deep-foreground"
            : "text-foreground"
        )}
      >
        Sheba Circle
      </span>
    </Link>
  );
}
