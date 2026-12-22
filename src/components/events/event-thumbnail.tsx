"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

import { cn } from "@/lib/utils";

interface EventThumbnailProps {
  src?: string | null;
  alt: string;
  className?: string;
}

function hasFailed(img: HTMLImageElement) {
  return img.complete && img.naturalWidth === 0;
}

/**
 * Shows an event's own thumbnail URL with a graceful fallback when the URL is
 * missing or fails to load. Event images are user-provided and can live on
 * hosts that are not configured in next.config.ts, so a plain <img> is used.
 */
export function EventThumbnail({ src, alt, className }: EventThumbnailProps) {
  const normalizedSrc = src?.trim() || null;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const showFallback =
    !normalizedSrc || failedSrc === normalizedSrc;

  return (
    <div className={cn("relative isolate overflow-hidden bg-muted", className)}>
      {!showFallback ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={normalizedSrc}
          ref={(img) => {
            // The image may already have failed before React hydrated and
            // attached onError, so check its state when the node mounts.
            if (img && hasFailed(img)) setFailedSrc(normalizedSrc);
          }}
          src={normalizedSrc}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(normalizedSrc)}
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-muted text-muted-foreground"
        >
          <ImageOff className="size-7" strokeWidth={1.6} aria-hidden="true" />
          <span className="text-xs font-medium">Event image unavailable</span>
        </div>
      )}
    </div>
  );
}
