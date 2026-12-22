"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  History,
  LayoutGrid,
  RefreshCw,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { EventEditDialog } from "@/components/events/event-edit-dialog";
import { ManageEventCard } from "@/components/events/manage-event-card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { deleteEvent, getMyEvents, isApiError } from "@/lib/api";
import { authCallbackHref } from "@/lib/auth-redirect";
import { isEventPast, isEventUpcoming } from "@/lib/event-format";
import { cn } from "@/lib/utils";
import type { EventRecord } from "@/types/event";

const NETWORK_ERROR_MESSAGE =
  "We can't reach the events service right now. Check your connection and try again.";
const DEFAULT_LOAD_ERROR_MESSAGE =
  "We couldn't load your events right now. Please try again in a moment.";
const DEFAULT_DELETE_ERROR_MESSAGE =
  "We couldn't delete this event right now. Please try again in a moment.";

type LoadStatus = "loading" | "ready" | "error";

interface LoadErrorState {
  message: string;
  showSignIn: boolean;
}

interface DeleteErrorState {
  message: string;
  showSignIn: boolean;
}

interface UnavailableNotice {
  title: string;
}

function sortManagedEvents(events: EventRecord[]): EventRecord[] {
  const now = new Date();

  return [...events].sort((first, second) => {
    const firstTime = new Date(first.eventDate).getTime();
    const secondTime = new Date(second.eventDate).getTime();
    const firstValid = Number.isFinite(firstTime);
    const secondValid = Number.isFinite(secondTime);

    if (firstValid !== secondValid) {
      return firstValid ? -1 : 1;
    }

    if (firstValid && secondValid) {
      const firstPast = isEventPast(first.eventDate, now);
      const secondPast = isEventPast(second.eventDate, now);

      if (firstPast !== secondPast) {
        return firstPast ? 1 : -1;
      }

      if (firstTime !== secondTime) {
        return firstPast ? secondTime - firstTime : firstTime - secondTime;
      }
    }

    return first._id.localeCompare(second._id);
  });
}

function getLoadError(error: unknown): LoadErrorState {
  if (!isApiError(error)) {
    return { message: DEFAULT_LOAD_ERROR_MESSAGE, showSignIn: false };
  }

  if (error.isUnauthorized) {
    return {
      message:
        "Your session has expired. Please sign in again to manage your events.",
      showSignIn: true,
    };
  }

  return {
    message: error.isNetworkError
      ? NETWORK_ERROR_MESSAGE
      : error.message.trim() || DEFAULT_LOAD_ERROR_MESSAGE,
    showSignIn: false,
  };
}

function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  iconClassName,
}: {
  label: string;
  value: number;
  helper: string;
  icon: LucideIcon;
  iconClassName: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-lg shadow-primary/5">
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          {label}
        </p>
        <p className="mt-1.5 font-heading text-3xl leading-none font-semibold tracking-tight text-foreground">
          {value}
        </p>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">{helper}</p>
      </div>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-xl",
          iconClassName
        )}
      >
        <Icon className="size-5" />
      </span>
    </div>
  );
}

function ManageEventsSkeleton() {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Loading your events…
      </p>

      <div aria-hidden="true" className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card p-5 shadow-lg shadow-primary/5"
          >
            <div className="space-y-2.5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-8 w-12" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="size-11 rounded-xl" />
          </div>
        ))}
      </div>

      <div
        aria-hidden="true"
        className="mt-8 flex items-center justify-between gap-3"
      >
        <div className="space-y-2">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-7 w-44" />
        </div>
        <Skeleton className="hidden h-6 w-28 rounded-full sm:block" />
      </div>

      <ul
        aria-hidden="true"
        className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
      >
        {Array.from({ length: 3 }).map((_, index) => (
          <li
            key={index}
            className="flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
          >
            <Skeleton className="aspect-16/10 w-full rounded-none" />
            <div className="px-5 pt-5">
              <Skeleton className="h-6 w-4/5" />
            </div>
            <div className="space-y-2.5 px-5 pt-3 pb-5">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/70 bg-muted/40 px-3 py-3">
              <Skeleton className="h-9 w-24 rounded-lg" />
              <div className="flex items-center gap-1.5">
                <Skeleton className="h-9 w-16 rounded-lg" />
                <Skeleton className="h-9 w-20 rounded-lg" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ManageEvents() {
  const router = useRouter();

  const [events, setEvents] = useState<EventRecord[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [loadError, setLoadError] = useState<LoadErrorState | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const [editingEvent, setEditingEvent] = useState<EventRecord | null>(null);
  const [eventToDelete, setEventToDelete] = useState<EventRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<DeleteErrorState | null>(null);
  const [unavailableNotice, setUnavailableNotice] =
    useState<UnavailableNotice | null>(null);

  const latestRequestRef = useRef(0);
  const deleteLockRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const requestId = ++latestRequestRef.current;

    getMyEvents()
      .then((data) => {
        if (cancelled || requestId !== latestRequestRef.current) return;
        const nextEvents = Array.isArray(data) ? data : [];
        setEvents(sortManagedEvents(nextEvents));
        setLoadError(null);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (cancelled || requestId !== latestRequestRef.current) return;
        setLoadError(getLoadError(error));
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  const handleRetry = () => {
    setStatus("loading");
    setLoadError(null);
    setLoadAttempt((attempt) => attempt + 1);
  };

  const handleEventUpdated = (updated: EventRecord) => {
    setEditingEvent(null);
    setUnavailableNotice(null);
    setEvents((previous) => {
      const hasEvent = previous.some((item) => item._id === updated._id);
      const nextEvents = hasEvent
        ? previous.map((item) =>
            item._id === updated._id ? updated : item
          )
        : [...previous, updated];
      return sortManagedEvents(nextEvents);
    });

    // Refresh the authoritative list after an update so counts and ordering
    // stay in sync with the server.
    const requestId = ++latestRequestRef.current;
    getMyEvents()
      .then((data) => {
        if (requestId !== latestRequestRef.current) return;
        if (Array.isArray(data)) {
          setEvents(sortManagedEvents(data));
          setStatus("ready");
          setLoadError(null);
        }
      })
      .catch(() => {
        // The locally updated event is already visible; keep it if the
        // background refresh cannot complete.
      });

    router.refresh();
  };

  const handleEventUnavailable = (eventId: string) => {
    const unavailable =
      events.find((item) => item._id === eventId) ?? editingEvent;

    latestRequestRef.current += 1;
    setEvents((previous) => previous.filter((item) => item._id !== eventId));
    setEditingEvent(null);
    setUnavailableNotice({
      title: unavailable?.title?.trim() || "This event",
    });
  };

  const handleEdit = (event: EventRecord) => {
    if (isDeleting) return;
    setEditingEvent(event);
  };

  const handleDeleteRequest = (event: EventRecord) => {
    if (isDeleting) return;
    setDeleteError(null);
    setEventToDelete(event);
  };

  const handleDeleteDialogOpenChange = (open: boolean) => {
    if (isDeleting) return;
    if (!open) {
      setEventToDelete(null);
      setDeleteError(null);
    }
  };

  const handleConfirmDelete = async () => {
    const target = eventToDelete;
    if (!target || deleteLockRef.current || isDeleting) return;

    deleteLockRef.current = true;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      await deleteEvent(target._id);
      latestRequestRef.current += 1;
      setEvents((previous) =>
        previous.filter((item) => item._id !== target._id)
      );
      setEventToDelete(null);
      setDeleteError(null);
      toast.success("Event deleted successfully!", {
        description: `“${target.title}” has been removed from your events.`,
      });
      router.refresh();
    } catch (error) {
      if (!isApiError(error)) {
        setDeleteError({
          message: DEFAULT_DELETE_ERROR_MESSAGE,
          showSignIn: false,
        });
        toast.error(DEFAULT_DELETE_ERROR_MESSAGE);
        return;
      }

      if (error.isNotFound) {
        latestRequestRef.current += 1;
        setEvents((previous) =>
          previous.filter((item) => item._id !== target._id)
        );
        setEventToDelete(null);
        setDeleteError(null);
        setUnavailableNotice({ title: target.title });
        toast.error("This event is no longer available.");
        return;
      }

      if (error.isUnauthorized) {
        const message =
          "Your session has expired. Please sign in again to delete this event.";
        setDeleteError({ message, showSignIn: true });
        toast.error(message);
        return;
      }

      if (error.isForbidden) {
        const message =
          "You can only delete events that you created. This event may belong to another organiser.";
        setDeleteError({ message, showSignIn: false });
        toast.error(message);
        return;
      }

      const message = error.isNetworkError
        ? NETWORK_ERROR_MESSAGE
        : error.message.trim() || DEFAULT_DELETE_ERROR_MESSAGE;
      setDeleteError({ message, showSignIn: false });
      toast.error(message);
    } finally {
      deleteLockRef.current = false;
      setIsDeleting(false);
    }
  };

  const totalCount = events.length;
  const upcomingCount = events.filter((event) =>
    isEventUpcoming(event.eventDate)
  ).length;
  const pastCount = events.filter((event) =>
    isEventPast(event.eventDate)
  ).length;

  if (status === "loading") {
    return <ManageEventsSkeleton />;
  }

  if (status === "error") {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-destructive/35 bg-card px-6 py-12 text-center shadow-lg shadow-primary/5 sm:py-14"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-6" aria-hidden="true" />
        </span>
        <div className="max-w-md space-y-1.5">
          <h2 className="font-heading text-2xl font-semibold">
            We couldn&apos;t load your events
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            {loadError?.message ?? DEFAULT_LOAD_ERROR_MESSAGE}
          </p>
          {loadError?.showSignIn ? (
            <p className="text-sm leading-6">
              <Link
                href={authCallbackHref("/login", "/manage-events")}
                className="font-semibold text-primary underline underline-offset-4"
              >
                Sign in again to continue
              </Link>
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 gap-2 rounded-xl bg-card px-4 text-sm font-semibold"
            onClick={handleRetry}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </Button>
          <Link
            href="/events"
            className={cn(
              buttonVariants({ variant: "ghost", size: "lg" }),
              "h-10 gap-2 rounded-xl px-4 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            Browse Events
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total events"
          value={totalCount}
          helper="Events you have created"
          icon={LayoutGrid}
          iconClassName="bg-primary/10 text-primary"
        />
        <StatCard
          label="Upcoming events"
          value={upcomingCount}
          helper="Still open for volunteers"
          icon={CalendarClock}
          iconClassName="bg-brand-accent/80 text-brand-accent-foreground"
        />
        <StatCard
          label="Completed events"
          value={pastCount}
          helper="Past events in your archive"
          icon={History}
          iconClassName="bg-muted text-muted-foreground"
        />
      </div>

      {unavailableNotice ? (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-2xl border border-brand-accent/50 bg-brand-accent/15 px-4 py-3.5 text-sm leading-6 text-foreground sm:px-5"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <AlertCircle
              className="mt-1 size-4 shrink-0 text-brand-accent-foreground dark:text-brand-accent"
              aria-hidden="true"
            />
            <p className="wrap-break-word">
              <span className="font-semibold">
                Event no longer available.
              </span>{" "}
              {unavailableNotice.title === "This event"
                ? "This event may have already been deleted, so it has been removed from your list."
                : `“${unavailableNotice.title}” may have already been deleted, so it has been removed from your list.`}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Dismiss notice"
            onClick={() => setUnavailableNotice(null)}
            className="shrink-0 rounded-lg text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      {totalCount === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-lg shadow-primary/5 sm:py-16">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CalendarPlus className="size-6" aria-hidden="true" />
          </span>
          <div className="max-w-md space-y-1.5">
            <h2 className="font-heading text-2xl font-semibold">
              No events yet
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              You haven&apos;t created any events yet. Share your first
              community-service activity and it will appear here.
            </p>
          </div>
          <Link
            href="/create-event"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 gap-2 rounded-xl px-5 text-sm font-semibold shadow-lg shadow-primary/20"
            )}
          >
            <CalendarPlus className="size-4" aria-hidden="true" />
            Create Event
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                Your events
              </p>
              <h2 className="mt-1 font-heading text-2xl font-semibold sm:text-[1.65rem]">
                Events you organise
              </h2>
            </div>
            <p
              role="status"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground"
            >
              <CheckCircle2
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {totalCount}
                </span>{" "}
                {totalCount === 1 ? "event" : "events"}
              </span>
            </p>
          </div>

          <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <li key={event._id} className="h-full">
                <ManageEventCard
                  event={event}
                  onEdit={handleEdit}
                  onDelete={handleDeleteRequest}
                />
              </li>
            ))}
          </ul>
        </>
      )}

      {editingEvent ? (
        <EventEditDialog
          key={`${editingEvent._id}-${editingEvent.updatedAt}`}
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onUpdated={handleEventUpdated}
          onEventUnavailable={handleEventUnavailable}
        />
      ) : null}

      <AlertDialog
        open={Boolean(eventToDelete)}
        onOpenChange={handleDeleteDialogOpenChange}
      >
        <AlertDialogContent className="rounded-2xl p-5 sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogMedia className="rounded-xl bg-destructive/10 text-destructive">
              <Trash2 className="size-5" aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle className="text-lg font-semibold">
              Delete this event?
            </AlertDialogTitle>
            <AlertDialogDescription className="leading-6">
              This will permanently delete{" "}
              <span className="font-semibold wrap-break-word text-foreground">
                “{eventToDelete?.title}”
              </span>{" "}
              and remove all participant registrations. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm leading-6 text-destructive"
            >
              <AlertCircle
                className="mt-1 size-4 shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-1">
                <p className="wrap-break-word">{deleteError.message}</p>
                {deleteError.showSignIn ? (
                  <p>
                    <Link
                      href={authCallbackHref("/login", "/manage-events")}
                      className="font-semibold underline underline-offset-4"
                    >
                      Sign in again to continue
                    </Link>
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <AlertDialogFooter className="-mx-5 -mb-5">
            <AlertDialogCancel
              disabled={isDeleting}
              className="h-10 rounded-xl bg-card px-4 text-sm font-semibold"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              aria-busy={isDeleting}
              onClick={() => void handleConfirmDelete()}
              className="h-10 gap-2 rounded-xl bg-destructive px-4 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? (
                <>
                  <Spinner />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2 className="size-4" aria-hidden="true" />
                  Delete Event
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
