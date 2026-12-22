"use client";

import { useState } from "react";
import { ImageIcon, ImageOff, Link2Off } from "lucide-react";

import { Spinner } from "@/components/ui/spinner";
import { isHttpUrl } from "@/lib/event-validation";
import { cn } from "@/lib/utils";

interface EventImagePreviewProps {
  url: string;
  title?: string;
  className?: string;
}

function hasFailed(img: HTMLImageElement) {
  return img.complete && img.naturalWidth === 0;
}

function hasLoaded(img: HTMLImageElement) {
  return img.complete && img.naturalWidth > 0;
}

/**
 * Live preview for the create-event image URL field. User-provided images can
 * live on any public host, so a plain <img> is used instead of next/image and
 * the component never assumes external domains are configured in next.config.
 */
export function EventImagePreview({
  url,
  title,
  className,
}: EventImagePreviewProps) {
  const normalizedUrl = url.trim();
  const hasUrl = normalizedUrl.length > 0;
  const isValidUrl = hasUrl && isHttpUrl(normalizedUrl);

  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);

  const isFailed = isValidUrl && failedUrl === normalizedUrl;
  const isLoaded = isValidUrl && loadedUrl === normalizedUrl;
  const alt = title?.trim()
    ? `${title.trim()} — event image preview`
    : "Event image preview";

  let content: React.ReactNode;

  if (!hasUrl) {
    content = (
      <div
        role="img"
        aria-label="No event image preview yet"
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-linear-to-br from-primary/5 via-muted to-accent/45 px-6 text-center"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl border border-border/70 bg-card text-primary shadow-sm">
          <ImageIcon className="size-5" aria-hidden="true" />
        </span>
        <span className="space-y-1">
          <span className="block font-heading text-base font-semibold text-foreground">
            Your event image will appear here
          </span>
          <span className="block max-w-xs text-xs leading-5 text-muted-foreground">
            Paste a public http:// or https:// image link above to see a live
            preview.
          </span>
        </span>
      </div>
    );
  } else if (!isValidUrl) {
    content = (
      <div
        role="img"
        aria-label="Invalid image URL"
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-destructive/5 px-6 text-center"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl border border-destructive/20 bg-card text-destructive shadow-sm">
          <Link2Off className="size-5" aria-hidden="true" />
        </span>
        <span className="space-y-1">
          <span className="block font-heading text-base font-semibold text-foreground">
            Enter a valid image URL
          </span>
          <span className="block max-w-xs text-xs leading-5 text-muted-foreground">
            The link needs to start with http:// or https:// before a preview
            can be shown.
          </span>
        </span>
      </div>
    );
  } else if (isFailed) {
    content = (
      <div
        role="img"
        aria-label="Image preview unavailable"
        className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted px-6 text-center"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl border border-border/70 bg-card text-muted-foreground shadow-sm">
          <ImageOff className="size-5" aria-hidden="true" />
        </span>
        <span className="space-y-1">
          <span className="block font-heading text-base font-semibold text-foreground">
            Preview unavailable
          </span>
          <span className="block max-w-xs text-xs leading-5 text-muted-foreground">
            This image link could not be loaded. It may be broken, private, or
            blocking embedding — you can still publish the event with it.
          </span>
        </span>
      </div>
    );
  } else {
    content = (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={normalizedUrl}
          ref={(img) => {
            // A cached image may already be complete before React attaches
            // onLoad/onError, so sync the preview state when the node mounts.
            if (!img) return;
            if (hasFailed(img)) {
              setFailedUrl(normalizedUrl);
            } else if (hasLoaded(img)) {
              setLoadedUrl(normalizedUrl);
            }
          }}
          src={normalizedUrl}
          alt={alt}
          decoding="async"
          onLoad={() => setLoadedUrl(normalizedUrl)}
          onError={() => setFailedUrl(normalizedUrl)}
          className={cn(
            "absolute inset-0 size-full object-cover transition-opacity duration-300 motion-reduce:transition-none",
            isLoaded ? "opacity-100" : "opacity-0"
          )}
        />

        {!isLoaded ? (
          <div
            role="status"
            className="absolute inset-0 flex items-center justify-center gap-2 bg-muted text-xs font-medium text-muted-foreground"
          >
            <Spinner className="size-4" />
            Loading preview…
          </div>
        ) : null}
      </>
    );
  }

  return (
    <div
      className={cn(
        "relative isolate aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/70 bg-muted",
        className
      )}
    >
      {content}
    </div>
  );
}
