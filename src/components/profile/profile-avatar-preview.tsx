"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

import { Spinner } from "@/components/ui/spinner";
import { isHttpUrl } from "@/lib/event-validation";
import { cn } from "@/lib/utils";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "SC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function hasFailed(img: HTMLImageElement) {
  return img.complete && img.naturalWidth === 0;
}

function hasLoaded(img: HTMLImageElement) {
  return img.complete && img.naturalWidth > 0;
}

interface ProfileAvatarPreviewProps {
  name: string;
  imageUrl: string;
  isDirty?: boolean;
}

/**
 * Live profile photo preview for the profile editor. User-provided images can
 * live on any public host, so a plain <img> is used instead of next/image and
 * the component never assumes external domains are configured in next.config.
 */
export function ProfileAvatarPreview({
  name,
  imageUrl,
  isDirty = false,
}: ProfileAvatarPreviewProps) {
  const normalizedUrl = imageUrl.trim();
  const hasUrl = normalizedUrl.length > 0;
  const isValidUrl = hasUrl && isHttpUrl(normalizedUrl);

  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);

  const isFailed = isValidUrl && failedUrl === normalizedUrl;
  const isLoaded = isValidUrl && loadedUrl === normalizedUrl;
  const isPendingImage = isValidUrl && !isFailed && !isLoaded;

  const displayName = name.trim() || "Your profile";
  const initials = getInitials(displayName);

  let previewLabel: string;

  if (isLoaded) {
    previewLabel = `${displayName} profile photo preview`;
  } else if (isPendingImage) {
    previewLabel = `Loading ${displayName} profile photo preview`;
  } else if (isFailed) {
    previewLabel = `${displayName} initials shown because the photo could not be loaded`;
  } else {
    previewLabel = `${displayName} initials preview`;
  }

  let statusMessage: string | null = null;
  if (!hasUrl) {
    statusMessage = "Initials will be shown. Add a photo link to preview an image.";
  } else if (!isValidUrl) {
    statusMessage = "Enter a valid http:// or https:// image link to preview your photo. Initials will be shown instead.";
  } else if (isPendingImage) {
    statusMessage = "Loading photo preview…";
  } else if (isFailed) {
    statusMessage = "This image could not be loaded. Your initials will be shown instead.";
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute -inset-3.5 rounded-full border border-dashed border-primary/25 motion-safe:animate-[spin_18s_linear_infinite]"
        />
        <div
          aria-hidden="true"
          className="absolute top-0 right-1 size-3 rounded-full border-2 border-secondary bg-primary shadow-sm"
        />
        <div
          role="img"
          aria-label={previewLabel}
          className="relative flex size-32 shrink-0 items-center justify-center overflow-hidden rounded-full border-[6px] border-card bg-linear-to-br from-primary/20 via-secondary to-accent font-heading text-3xl font-semibold text-primary shadow-[0_18px_45px_-18px_rgba(15,23,42,0.45)] ring-1 ring-primary/20 sm:size-36 sm:text-4xl"
        >
          <span aria-hidden="true">{initials}</span>

          {isValidUrl && !isFailed ? (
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
                alt=""
                aria-hidden="true"
                decoding="async"
                onLoad={() => setLoadedUrl(normalizedUrl)}
                onError={() => setFailedUrl(normalizedUrl)}
                className={cn(
                  "absolute inset-0 size-full object-cover transition-opacity duration-300 motion-reduce:transition-none",
                  isLoaded ? "opacity-100" : "opacity-0"
                )}
              />
              {isPendingImage ? (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center bg-card/70 text-primary backdrop-blur-[1px]"
                >
                  <Spinner className="size-6" aria-hidden="true" />
                </span>
              ) : null}
            </>
          ) : null}

          {isFailed ? (
            <span
              aria-hidden="true"
              className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full border-2 border-card bg-destructive text-destructive-foreground shadow-sm"
            >
              <ImageOff className="size-3.5" aria-hidden="true" />
            </span>
          ) : null}

          {!isFailed && isLoaded ? (
            <span
              aria-hidden="true"
              className="absolute right-1 bottom-1 size-4 rounded-full border-[3px] border-card bg-emerald-500"
            />
          ) : null}
        </div>
      </div>

      {statusMessage ? (
        <p
          role={isFailed || isPendingImage ? "status" : undefined}
          className={cn(
            "max-w-64 rounded-full px-3 py-1.5 text-center text-xs leading-5",
            isFailed
              ? "bg-destructive/10 text-destructive"
              : "bg-muted/70 text-muted-foreground"
          )}
        >
          {statusMessage}
        </p>
      ) : (
        <p
          className={cn(
            "inline-flex max-w-64 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold leading-5",
            isDirty
              ? "bg-brand-accent/15 text-brand-accent-foreground dark:text-brand-accent"
              : "bg-primary/10 text-primary"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              isDirty ? "bg-brand-accent" : "bg-primary"
            )}
          />
          {isDirty ? "Unsaved preview" : "Live profile preview"}
        </p>
      )}
    </div>
  );
}
