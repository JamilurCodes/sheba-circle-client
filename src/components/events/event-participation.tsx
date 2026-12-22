"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarX2,
  CheckCircle2,
  HandHeart,
  Info,
  LogIn,
  RefreshCw,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { getEventById, isApiError, joinEvent } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { isEventPast } from "@/lib/event-format";
import { cn } from "@/lib/utils";
import type { EventDetails } from "@/types/event";

const NETWORK_ERROR_MESSAGE =
  "We can't reach the events service right now. Check your connection and try again.";
const DEFAULT_SYNC_ERROR_MESSAGE =
  "We couldn't check your registration status right now. Please try again.";
const DEFAULT_JOIN_ERROR_MESSAGE =
  "We couldn't join this event right now. Please try again in a moment.";

const ACTION_CLASS = "h-11 w-full gap-2 rounded-xl px-4 text-sm font-semibold";

type SyncState =
  | { status: "idle" }
  | { status: "loading"; userId: string; eventId: string }
  | {
      status: "success";
      userId: string;
      eventId: string;
      details: EventDetails;
    }
  | { status: "error"; userId: string; eventId: string; message: string };

interface Feedback {
  tone: "success" | "info" | "error";
  message: string;
}

interface EventParticipationProps {
  eventId: string;
  eventDate: string;
  initialParticipantCount: number;
  className?: string;
}

function messageFromError(error: unknown, fallback: string): string {
  if (isApiError(error)) {
    if (error.isNetworkError) return NETWORK_ERROR_MESSAGE;
    if (error.message.trim()) return error.message;
  }

  return fallback;
}

export function EventParticipation({
  eventId,
  eventDate,
  initialParticipantCount,
  className,
}: EventParticipationProps) {
  const { data: session, isPending: isSessionPending } = useSession();
  const userId = session?.user?.id ?? null;
  const isSignedIn = Boolean(userId);

  const [sync, setSync] = useState<SyncState>({ status: "idle" });
  const [syncAttempt, setSyncAttempt] = useState(0);
  const [isJoining, setIsJoining] = useState(false);
  const joiningRef = useRef(false);
  const [registrationClosed, setRegistrationClosed] = useState(false);
  const [eventUnavailable, setEventUnavailable] = useState(false);
  const [forceSignIn, setForceSignIn] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    getEventById(eventId)
      .then((details) => {
        if (cancelled) return;
        setEventUnavailable(false);
        setSync({ status: "success", userId, eventId, details });
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        if (isApiError(error) && error.isNotFound) {
          setEventUnavailable(true);
          setSync({
            status: "error",
            userId,
            eventId,
            message: "This event is no longer available.",
          });
          return;
        }

        setSync({
          status: "error",
          userId,
          eventId,
          message: messageFromError(error, DEFAULT_SYNC_ERROR_MESSAGE),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [userId, eventId, syncAttempt]);

  const hasCurrentSync =
    isSignedIn &&
    sync.status === "success" &&
    sync.userId === userId &&
    sync.eventId === eventId;
  const currentSync = hasCurrentSync ? sync : null;
  const syncedDetails = currentSync?.details ?? null;
  const currentSyncError =
    isSignedIn &&
    sync.status === "error" &&
    sync.userId === userId &&
    sync.eventId === eventId
      ? sync.message
      : null;
  const isSyncingDetails =
    isSignedIn && !hasCurrentSync && !currentSyncError;

  const participantCount =
    syncedDetails?.participantCount ?? initialParticipantCount;
  const isJoined = Boolean(syncedDetails?.isJoined);
  const isRegistrationClosed =
    registrationClosed || isEventPast(eventDate);
  const signInHref = `/login?callbackUrl=/events/${encodeURIComponent(eventId)}`;

  const handleRetrySync = () => {
    if (!userId) return;
    setSync({ status: "loading", userId, eventId });
    setSyncAttempt((attempt) => attempt + 1);
  };

  const handleJoin = async () => {
    if (
      joiningRef.current ||
      isJoining ||
      isJoined ||
      isRegistrationClosed ||
      eventUnavailable ||
      !userId
    ) {
      return;
    }

    joiningRef.current = true;
    setIsJoining(true);
    setFeedback(null);

    try {
      await joinEvent(eventId);

      let latest: EventDetails | null = null;
      try {
        latest = await getEventById(eventId);
      } catch {
        latest = null;
      }

      if (latest) {
        setSync({
          status: "success",
          userId,
          eventId,
          details: { ...latest, isJoined: true },
        });
        setRegistrationClosed(isEventPast(latest.eventDate));
      } else if (syncedDetails) {
        setSync({
          status: "success",
          userId,
          eventId,
          details: {
            ...syncedDetails,
            isJoined: true,
            participantCount: syncedDetails.participantCount + 1,
          },
        });
      }

      setForceSignIn(false);
      setEventUnavailable(false);
      setFeedback({
        tone: "success",
        message: "You're in! Your spot has been saved.",
      });
      toast.success("You joined the event!");
    } catch (error) {
      if (!isApiError(error)) {
        setFeedback({ tone: "error", message: DEFAULT_JOIN_ERROR_MESSAGE });
        toast.error(DEFAULT_JOIN_ERROR_MESSAGE);
        return;
      }

      if (error.status === 409) {
        const conflictMessage = error.serverMessage ?? error.message;
        const messageSaysDuplicate = /already joined/i.test(conflictMessage);

        let latest: EventDetails | null = null;
        try {
          latest = await getEventById(eventId);
        } catch {
          latest = null;
        }

        // The backend can return the same 409 status for duplicate and past
        // event conflicts. Refetch authoritative state so each case is handled
        // correctly even when the error message is generic.
        const isDuplicate =
          messageSaysDuplicate || Boolean(latest?.isJoined);

        if (latest) {
          setSync({
            status: "success",
            userId,
            eventId,
            details: isDuplicate ? { ...latest, isJoined: true } : latest,
          });
          setRegistrationClosed(isEventPast(latest.eventDate));
        } else if (isDuplicate && syncedDetails) {
          setSync({
            status: "success",
            userId,
            eventId,
            details: { ...syncedDetails, isJoined: true },
          });
        }

        if (isDuplicate) {
          const message = "You have already joined this event.";
          setFeedback({ tone: "info", message });
          toast.info(message);
        } else {
          setRegistrationClosed(true);
          const message =
            "This event has already started or passed, so registration is closed.";
          setFeedback({ tone: "info", message });
          toast.error(message);
        }

        return;
      }

      if (error.status === 404) {
        setEventUnavailable(true);
        setFeedback(null);
        toast.error("This event is no longer available.");
        return;
      }

      if (error.status === 401) {
        setForceSignIn(true);
        const message =
          "Your session has expired. Please sign in again to join this event.";
        setFeedback({ tone: "error", message });
        toast.error(message);
        return;
      }

      const message = messageFromError(error, DEFAULT_JOIN_ERROR_MESSAGE);
      setFeedback({ tone: "error", message });
      toast.error(message);
    } finally {
      joiningRef.current = false;
      setIsJoining(false);
    }
  };

  const joinButton = (
    <Button
      type="button"
      size="lg"
      className={ACTION_CLASS}
      disabled={isJoining}
      aria-busy={isJoining}
      onClick={() => void handleJoin()}
    >
      {isJoining ? (
        <>
          <Spinner />
          Joining…
        </>
      ) : (
        <>
          <HandHeart className="size-4" aria-hidden="true" />
          Join Event
        </>
      )}
    </Button>
  );

  const joinedButton = (
    <Button
      type="button"
      size="lg"
      disabled
      className={cn(
        ACTION_CLASS,
        "disabled:border-success/30 disabled:bg-success/10 disabled:text-success disabled:opacity-100 dark:disabled:bg-success/15"
      )}
    >
      <CheckCircle2 className="size-4" aria-hidden="true" />
      Joined
    </Button>
  );

  const endedButton = (
    <Button
      type="button"
      size="lg"
      disabled
      className={cn(
        ACTION_CLASS,
        "disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
      )}
    >
      <CalendarX2 className="size-4" aria-hidden="true" />
      Event ended
    </Button>
  );

  const checkingButton = (label: string) => (
    <Button
      type="button"
      size="lg"
      disabled
      className={cn(ACTION_CLASS, "disabled:opacity-100")}
    >
      <Spinner />
      {label}
    </Button>
  );

  const signInButton = (
    <Link
      href={signInHref}
      className={cn(buttonVariants({ size: "lg" }), ACTION_CLASS)}
    >
      <LogIn className="size-4" aria-hidden="true" />
      Sign In to Join
    </Link>
  );

  const unavailableButton = (
    <Button
      type="button"
      size="lg"
      disabled
      className={cn(
        ACTION_CLASS,
        "disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100"
      )}
    >
      <CalendarX2 className="size-4" aria-hidden="true" />
      Event unavailable
    </Button>
  );

  let action: ReactNode;
  let helperText: string | null = null;

  if (isSessionPending) {
    action = checkingButton("Checking sign-in status…");
  } else if (eventUnavailable) {
    action = unavailableButton;
  } else if (!isSignedIn || forceSignIn) {
    if (isRegistrationClosed) {
      action = endedButton;
      helperText = "Registration is closed for past events.";
    } else {
      action = signInButton;
      helperText = forceSignIn
        ? "Sign in again to continue joining this event."
        : "You'll return to this event right after signing in.";
    }
  } else if (isSyncingDetails) {
    action = checkingButton("Checking your registration…");
  } else if (currentSyncError) {
    action = (
      <div className="space-y-2.5">
        <p role="alert" className="text-sm leading-6 text-destructive">
          {currentSyncError}
        </p>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className={cn(ACTION_CLASS, "bg-card")}
          onClick={handleRetrySync}
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      </div>
    );
  } else if (isJoined) {
    action = joinedButton;
    helperText = "We've saved your spot for this event.";
  } else if (isRegistrationClosed) {
    action = endedButton;
    helperText = "This event has already taken place, so registration is closed.";
  } else {
    action = joinButton;
    helperText = "Joining saves your spot instantly.";
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-card px-3.5 py-3">
        <span className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <Users className="size-4 text-primary" aria-hidden="true" />
          Participants
        </span>
        <span
          className="font-heading text-xl leading-none font-semibold text-foreground"
          aria-live="polite"
          aria-atomic="true"
        >
          {participantCount}
        </span>
      </div>

      <div className="space-y-2.5">
        {action}
        {helperText ? (
          <p className="text-center text-xs leading-5 text-muted-foreground">
            {helperText}
          </p>
        ) : null}
      </div>

      {eventUnavailable ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-3 text-sm leading-6 text-destructive"
        >
          <AlertCircle
            className="mt-1 size-4 shrink-0"
            aria-hidden="true"
          />
          <p>
            This event is no longer available.{" "}
            <Link
              href="/events"
              className="font-semibold underline underline-offset-4"
            >
              Browse upcoming events
            </Link>
          </p>
        </div>
      ) : feedback ? (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={cn(
            "flex items-start gap-2 rounded-xl border px-3.5 py-3 text-sm leading-6",
            feedback.tone === "error"
              ? "border-destructive/30 bg-destructive/5 text-destructive"
              : feedback.tone === "success"
                ? "border-success/30 bg-success/10 text-success"
                : "border-primary/20 bg-primary/5 text-foreground"
          )}
        >
          {feedback.tone === "error" ? (
            <AlertCircle
              className="mt-1 size-4 shrink-0"
              aria-hidden="true"
            />
          ) : feedback.tone === "success" ? (
            <CheckCircle2
              className="mt-1 size-4 shrink-0"
              aria-hidden="true"
            />
          ) : (
            <Info className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
          )}
          <p>{feedback.message}</p>
        </div>
      ) : null}
    </div>
  );
}
