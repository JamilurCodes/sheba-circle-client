"use client";

import { useState } from "react";
import { CheckCircle2, CircleDashed, Upload, XCircle } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  apiFetch,
  createEvent,
  getMyEvents,
  isApiError,
  updateEvent,
} from "@/lib/api";
import {
  formatEventDateTime,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from "@/lib/event-format";
import {
  validateEventDraft,
  type EventValidationErrors,
} from "@/lib/event-validation";
import type { CreateEventPayload, EventRecord } from "@/types/event";

interface DevelopmentEventDraft extends CreateEventPayload {
  id: string;
  mode: "replace" | "create";
}

type ImportStatus =
  | "ready"
  | "submitting"
  | "succeeded"
  | "duplicate"
  | "failed";

interface ImportResult {
  status: ImportStatus;
  message?: string;
}

const IMPORT_DRAFTS: DevelopmentEventDraft[] = [
  {
    id: "replace-plantation",
    mode: "replace",
    title: "Green Sylhet Tree Plantation Drive",
    description:
      "Join local volunteers for a morning of tree planting along a busy roadside in Sylhet. We will prepare planting pits, set young shade trees into the soil, and water them before the day warms up. Saplings, gloves, watering cans, and light refreshments will be available on site. Wear comfortable shoes and bring a reusable water bottle if you can. Volunteers of all ages are welcome, and no previous gardening experience is needed. Image source: Unsplash.",
    eventType: "Plantation",
    imageUrl:
      "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1200&q=85",
    location: "Shahi Eidgah area, Sylhet, Bangladesh",
    eventDate: "2026-12-27T08:30:00+06:00",
  },
  {
    id: "replace-cleanup",
    mode: "replace",
    title: "Surma Riverside Community Cleanup",
    description:
      "Help keep the Surma riverfront clean and welcoming for everyone. Volunteers will collect litter and plastic waste along the riverbank, sort recyclable material into separate bags, and record what we gather so the community can track progress. Gloves, collection bags, and drinking water will be provided. Please wear clothes you do not mind getting dusty and bring a reusable water bottle. Families and first-time volunteers are welcome to join for as long as they are able. Image source: Unsplash.",
    eventType: "Cleanup",
    imageUrl:
      "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1200&q=85",
    location: "Kazir Bazar riverfront, Surma River, Sylhet",
    eventDate: "2027-01-02T09:00:00+06:00",
  },
  {
    id: "create-donation",
    mode: "create",
    title: "Community Essentials Donation Drive",
    description:
      "Support neighbours by contributing essential household items for a community donation drive. Volunteers will welcome donors, check and sort donated items into family packs, and label boxes so they are easy to distribute. Items needed include soap, toothpaste, sanitary products, notebooks, pens, and clean towels. If you are helping to organise, please arrive a little early to set up the sorting tables. Donations gathered during the drive will be shared with community volunteers for local distribution. Image source: Unsplash.",
    eventType: "Donation",
    imageUrl:
      "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=1200&q=85",
    location: "Zindabazar, Sylhet, Bangladesh",
    eventDate: "2027-01-06T10:30:00+06:00",
  },
  {
    id: "create-clothes",
    mode: "create",
    title: "Winter Clothes Sharing Day",
    description:
      "Share warm winter clothing with families who need extra layers during the colder weeks. Volunteers will collect, sort, and pack clean jackets, sweaters, blankets, and socks by size before they are handed on to neighbours in Sylhet. Please bring gently used items that are washed and in good condition, or come along to help sort and pack. Small tables, bags, and cups of tea will be ready at the venue. Every pair of helping hands makes the morning feel warmer. Image source: Unsplash.",
    eventType: "Clothes Distribution",
    imageUrl:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85",
    location: "Ambarkhana, Sylhet, Bangladesh",
    eventDate: "2027-01-09T15:00:00+06:00",
  },
  {
    id: "create-food-support",
    mode: "create",
    title: "Community Food Support Initiative",
    description:
      "Join a community food packing and distribution session for households facing a difficult stretch. Volunteers will check supplies, pack rice, lentils, oil, vegetables, and dry food into balanced family parcels, then help distribute parcels to nearby households with care and respect for privacy. Please wear comfortable clothing and bring a reusable water bottle. Those with experience handling food should let the coordinator know on arrival. We will work together in small teams and take breaks regularly. Image source: Unsplash.",
    eventType: "Food Distribution",
    imageUrl:
      "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=1200&q=85",
    location: "Tilagarh, Sylhet, Bangladesh",
    eventDate: "2027-01-13T16:30:00+06:00",
  },
  {
    id: "create-awareness",
    mode: "create",
    title: "Youth Environmental Awareness Workshop",
    description:
      "Join an interactive workshop on practical environmental care in everyday life. Participants will explore waste separation, water conservation, tree care, and how small changes at home, school, or work can help keep Sylhet cleaner and greener. The session includes short talks, group activities, and a planning exercise where teams design an action they can start in their own neighbourhood. Notebooks, worksheets, and drinking water will be provided. No prior knowledge is required, and questions are welcome throughout. Image source: Unsplash.",
    eventType: "Awareness",
    imageUrl:
      "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1200&q=85",
    location: "Chouhatta, Sylhet, Bangladesh",
    eventDate: "2027-01-16T11:00:00+06:00",
  },
];

const INITIAL_RESULTS: ImportResult[] = IMPORT_DRAFTS.map(() => ({
  status: "ready",
}));
const EVENTS_PER_PAGE = 50;
const MAX_DUPLICATE_SCAN_PAGES = 100;
const REPLACEMENT_DRAFTS = IMPORT_DRAFTS.filter(
  (draft) => draft.mode === "replace",
);

function duplicateKey(
  event: Pick<EventRecord, "title" | "eventDate" | "location">,
): string {
  const eventTime = new Date(event.eventDate).getTime();
  return [
    event.title.trim().toLowerCase(),
    Number.isFinite(eventTime) ? String(eventTime) : "invalid-date",
    event.location.trim().toLowerCase(),
  ].join("|");
}

function errorMessage(error: unknown): string {
  if (isApiError(error)) return error.message;
  return error instanceof Error ? error.message : "Unexpected error.";
}

async function getAllUpcomingEvents(): Promise<EventRecord[]> {
  const firstPage = await apiFetch<EventRecord[]>("/api/events", {
    query: { page: 1, limit: EVENTS_PER_PAGE },
  });
  const totalPages = firstPage.pagination?.totalPages ?? 1;

  if (totalPages > MAX_DUPLICATE_SCAN_PAGES) {
    throw new Error(
      `Duplicate checking stopped because there are more than ${MAX_DUPLICATE_SCAN_PAGES * EVENTS_PER_PAGE} upcoming events.`,
    );
  }

  const existing = [...firstPage.data];
  for (let page = 2; page <= totalPages; page += 1) {
    const response = await apiFetch<EventRecord[]>("/api/events", {
      query: { page, limit: EVENTS_PER_PAGE },
    });
    existing.push(...response.data);
  }

  return existing;
}

function getDraftPayload(draft: DevelopmentEventDraft): CreateEventPayload {
  return {
    title: draft.title.trim(),
    description: draft.description.trim(),
    eventType: draft.eventType,
    imageUrl: draft.imageUrl.trim(),
    location: draft.location.trim(),
    eventDate: new Date(draft.eventDate).toISOString(),
  };
}

function getValidationErrors(
  draft: DevelopmentEventDraft,
): EventValidationErrors {
  return validateEventDraft(draft);
}

export function DevelopmentBulkEventImporter() {
  const router = useRouter();
  const [drafts, setDrafts] = useState(IMPORT_DRAFTS);
  const [results, setResults] = useState(INITIAL_RESULTS);
  const [ownedUpcomingEvents, setOwnedUpcomingEvents] = useState<EventRecord[] | null>(null);
  const [isLoadingOwnedEvents, setIsLoadingOwnedEvents] = useState(false);
  const [ownedEventsError, setOwnedEventsError] = useState<string | null>(null);
  const [replacementIds, setReplacementIds] = useState<Record<string, string>>({});
  const [replacementApproved, setReplacementApproved] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);

  const updateDraft = (index: number, patch: Partial<DevelopmentEventDraft>) => {
    setDrafts((previous) =>
      previous.map((draft, draftIndex) =>
        draftIndex === index ? { ...draft, ...patch } : draft,
      ),
    );
    setResults((previous) =>
      previous.map((result, resultIndex) =>
        resultIndex === index && result.status !== "succeeded"
          ? { status: "ready" }
          : result,
      ),
    );
    setReplacementApproved(false);
    setSummary(null);
  };

  const updateResult = (index: number, result: ImportResult) => {
    setResults((previous) =>
      previous.map((current, resultIndex) =>
        resultIndex === index ? result : current,
      ),
    );
  };

  const loadOwnedEvents = async () => {
    setIsLoadingOwnedEvents(true);
    setOwnedEventsError(null);
    setReplacementApproved(false);

    try {
      const events = await getMyEvents();
      setOwnedUpcomingEvents(
        events
          .filter((event) => new Date(event.eventDate).getTime() > Date.now())
          .sort(
            (first, second) =>
              new Date(first.eventDate).getTime() -
              new Date(second.eventDate).getTime(),
          ),
      );
    } catch (error) {
      setOwnedUpcomingEvents(null);
      setOwnedEventsError(errorMessage(error));
    } finally {
      setIsLoadingOwnedEvents(false);
    }
  };

  const targetIds = REPLACEMENT_DRAFTS.map(
    (draft) => replacementIds[draft.id] ?? "",
  );
  const hasDistinctReplacementTargets =
    targetIds.every(Boolean) && new Set(targetIds).size === REPLACEMENT_DRAFTS.length;
  const allDraftsValid = drafts.every(
    (draft) => Object.keys(getValidationErrors(draft)).length === 0,
  );
  const hasPendingDrafts = results.some((result) => result.status !== "succeeded");
  const canImport =
    ownedUpcomingEvents !== null &&
    hasDistinctReplacementTargets &&
    replacementApproved &&
    allDraftsValid &&
    hasPendingDrafts &&
    !isLoadingOwnedEvents &&
    !isImporting;

  const handleImport = async () => {
    if (!canImport || !ownedUpcomingEvents || isImporting) return;

    const ownedEventIds = new Set(ownedUpcomingEvents.map((event) => event._id));
    if (targetIds.some((id) => !ownedEventIds.has(id))) {
      setSummary("Reload your upcoming events and select two events that belong to your account.");
      return;
    }

    setIsImporting(true);
    setSummary(null);
    setResults((previous) =>
      previous.map((result) =>
        result.status === "succeeded" ? result : { status: "ready" },
      ),
    );

    let updatedCount = 0;
    let createdCount = 0;
    let duplicateCount = 0;
    let failedCount = 0;
    const validDraftIndexes: number[] = [];

    try {
      for (const [index, draft] of drafts.entries()) {
        if (results[index].status === "succeeded") continue;

        const errors = getValidationErrors(draft);
        if (Object.keys(errors).length > 0) {
          failedCount += 1;
          updateResult(index, {
            status: "failed",
            message: Object.entries(errors)
              .map(([field, message]) => `${field}: ${message}`)
              .join("; "),
          });
        } else {
          validDraftIndexes.push(index);
        }
      }

      if (validDraftIndexes.length === 0) {
        setSummary("No pending events remain; previously completed rows were not resubmitted.");
        return;
      }

      let existingEvents: EventRecord[];
      try {
        existingEvents = await getAllUpcomingEvents();
      } catch (error) {
        const reason = errorMessage(error);
        for (const index of validDraftIndexes) {
          failedCount += 1;
          updateResult(index, {
            status: "failed",
            message: `Duplicate check failed; this event was not submitted. ${reason}`,
          });
        }
        setSummary("Duplicate checking failed, so no pending events were submitted.");
        return;
      }

      const existingByKey = new Map<string, EventRecord[]>();
      for (const existing of existingEvents) {
        const key = duplicateKey(existing);
        const matches = existingByKey.get(key) ?? [];
        matches.push(existing);
        existingByKey.set(key, matches);
      }
      const batchKeys = new Set<string>();

      for (const index of validDraftIndexes) {
        const draft = drafts[index];
        const payload = getDraftPayload(draft);
        const key = duplicateKey(payload);
        const targetId = draft.mode === "replace" ? replacementIds[draft.id] : undefined;
        const matchesOtherEvent = (existingByKey.get(key) ?? []).some(
          (existing) => existing._id !== targetId,
        );

        if (matchesOtherEvent || batchKeys.has(key)) {
          duplicateCount += 1;
          updateResult(index, {
            status: "duplicate",
            message: "Skipped: an event with the same title, date, and location already exists.",
          });
          continue;
        }

        batchKeys.add(key);
        updateResult(index, { status: "submitting" });

        try {
          if (draft.mode === "replace") {
            await updateEvent(targetId!, payload);
            updatedCount += 1;
            updateResult(index, {
              status: "succeeded",
              message: "Selected event updated successfully; ownership was verified by the backend.",
            });
          } else {
            await createEvent(payload);
            createdCount += 1;
            updateResult(index, {
              status: "succeeded",
              message: "Created successfully for the signed-in account.",
            });
          }
        } catch (error) {
          failedCount += 1;
          updateResult(index, {
            status: "failed",
            message: errorMessage(error),
          });
        }
      }

      setSummary(
        `${updatedCount} existing events updated, ${createdCount} new events created, ${duplicateCount} duplicates skipped, ${failedCount} failed.`,
      );
      if (updatedCount + createdCount > 0) router.refresh();
    } finally {
      setIsImporting(false);
    }
  };

  const selectedIds = new Set(targetIds);

  return (
    <section
      aria-labelledby="development-importer-heading"
      className="rounded-2xl border border-dashed border-primary/35 bg-primary/5 p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-primary uppercase">
            Development only
          </p>
          <h2 id="development-importer-heading" className="mt-1 font-heading text-xl font-semibold">
            Bulk event importer
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Preview two replacement events and four new Sylhet events. Nothing is submitted until you choose the two existing events, confirm the replacements, and start the import. Requests run sequentially through the authenticated event APIs.
          </p>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-primary/20 bg-card px-2.5 py-1 text-xs font-medium text-primary">
          2 replacements · 4 new
        </span>
      </div>

      <div className="mt-5 rounded-xl border border-border/70 bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold">Choose the two events to replace</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Only events returned by your authenticated “My Events” endpoint are selectable.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={loadOwnedEvents}
            disabled={isLoadingOwnedEvents || isImporting}
          >
            {isLoadingOwnedEvents ? <Spinner /> : null}
            {ownedUpcomingEvents === null ? "Load my upcoming events" : "Reload my upcoming events"}
          </Button>
        </div>

        {ownedUpcomingEvents ? (
          ownedUpcomingEvents.length > 0 ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {REPLACEMENT_DRAFTS.map((draft) => {
                const targetId = replacementIds[draft.id] ?? "";
                const target = ownedUpcomingEvents.find(
                  (event) => event._id === targetId,
                );
                const succeeded = results[IMPORT_DRAFTS.indexOf(draft)].status === "succeeded";

                return (
                  <Field key={draft.id}>
                    <FieldLabel htmlFor={`replace-target-${draft.id}`}>
                      {draft.title}
                    </FieldLabel>
                    <select
                      id={`replace-target-${draft.id}`}
                      value={targetId}
                      disabled={isImporting || isLoadingOwnedEvents || succeeded}
                      onChange={(event) => {
                        setReplacementIds((previous) => ({
                          ...previous,
                          [draft.id]: event.target.value,
                        }));
                        setReplacementApproved(false);
                        updateResult(IMPORT_DRAFTS.indexOf(draft), { status: "ready" });
                        setSummary(null);
                      }}
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
                    >
                      <option value="">Choose an event you own…</option>
                      {ownedUpcomingEvents.map((event) => (
                        <option
                          key={event._id}
                          value={event._id}
                          disabled={selectedIds.has(event._id) && event._id !== targetId}
                        >
                          {event.title} · {formatEventDateTime(event.eventDate)} · {event.location}
                        </option>
                      ))}
                    </select>
                    {target ? (
                      <FieldDescription>
                        This event will be replaced with the preview below. Current title: {target.title}.
                      </FieldDescription>
                    ) : null}
                  </Field>
                );
              })}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No upcoming events owned by this account were found. The two replacement slots must be selected before this six-event import can run.
            </p>
          )
        ) : null}

        {ownedEventsError ? (
          <p role="alert" className="mt-4 text-sm text-destructive">
            Could not load your events: {ownedEventsError}
          </p>
        ) : null}

        {ownedUpcomingEvents && hasDistinctReplacementTargets ? (
          <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm leading-6">
            <input
              type="checkbox"
              checked={replacementApproved}
              disabled={isImporting}
              onChange={(event) => setReplacementApproved(event.target.checked)}
              className="mt-1 size-4 accent-primary"
            />
            <span>
              I approve replacing the two selected events with the replacement previews above. This action updates existing records.
            </span>
          </label>
        ) : null}
      </div>

      <div className="mt-5 grid gap-4">
        {drafts.map((draft, index) => {
          const validationErrors = getValidationErrors(draft);
          const result = results[index];
          const isDraftLocked = isImporting || result.status === "succeeded";

          return (
            <article
              key={draft.id}
              className="rounded-xl border border-border/70 bg-card p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[0.7rem] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    {draft.mode === "replace" ? "Replace selected event" : "Create new event"}
                  </p>
                  <h3 className="mt-1 font-semibold">{draft.title}</h3>
                  <p className="mt-1 text-xs font-medium text-primary">
                    {draft.eventType} · {formatEventDateTime(draft.eventDate)}
                  </p>
                </div>
                <ImportStatusBadge mode={draft.mode} result={result} />
              </div>

              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {draft.description}
              </p>
              <p className="mt-2 text-sm font-medium">{draft.location}</p>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field data-invalid={Boolean(validationErrors.imageUrl)}>
                  <FieldLabel htmlFor={`dev-import-image-${draft.id}`}>
                    Image URL
                  </FieldLabel>
                  <Input
                    id={`dev-import-image-${draft.id}`}
                    type="url"
                    value={draft.imageUrl}
                    onChange={(event) => updateDraft(index, { imageUrl: event.target.value })}
                    disabled={isDraftLocked}
                    aria-invalid={Boolean(validationErrors.imageUrl)}
                  />
                  <FieldDescription>
                    Must be a direct, reachable HTTP or HTTPS image URL.
                  </FieldDescription>
                  {validationErrors.imageUrl ? (
                    <FieldError>{validationErrors.imageUrl}</FieldError>
                  ) : null}
                </Field>

                <Field data-invalid={Boolean(validationErrors.eventDate)}>
                  <FieldLabel htmlFor={`dev-import-date-${draft.id}`}>
                    Event date and time
                  </FieldLabel>
                  <Input
                    id={`dev-import-date-${draft.id}`}
                    type="datetime-local"
                    value={toDateTimeLocalValue(draft.eventDate)}
                    onChange={(event) => {
                      const value = event.currentTarget.value;
                      updateDraft(index, {
                        eventDate: value ? fromDateTimeLocalValue(value) ?? value : "",
                      });
                    }}
                    disabled={isDraftLocked}
                    aria-invalid={Boolean(validationErrors.eventDate)}
                  />
                  {validationErrors.eventDate ? (
                    <FieldError>{validationErrors.eventDate}</FieldError>
                  ) : null}
                </Field>
              </div>

              {Object.entries(validationErrors)
                .filter(([field]) => field !== "imageUrl" && field !== "eventDate")
                .map(([field, message]) => (
                  <p key={field} className="mt-2 text-xs text-destructive">
                    {field}: {message}
                  </p>
                ))}

              {result.message ? (
                <p
                  role={result.status === "failed" ? "alert" : "status"}
                  className={
                    result.status === "failed"
                      ? "mt-3 text-sm text-destructive"
                      : "mt-3 text-sm text-muted-foreground"
                  }
                >
                  {result.message}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-muted-foreground">
          Every submitted event is validated here and again by the backend. Ownership is verified server-side; creator details are never sent by this importer.
        </p>
        <Button
          type="button"
          onClick={handleImport}
          disabled={!canImport}
          className="h-10 gap-2 rounded-xl px-4 font-semibold"
        >
          {isImporting ? <Spinner /> : <Upload className="size-4" aria-hidden="true" />}
          {isImporting ? "Importing sequentially…" : "Approve replacements and import"}
        </Button>
      </div>

      {summary ? (
        <p role="status" aria-live="polite" className="mt-4 rounded-lg bg-card px-3 py-2 text-sm font-medium">
          {summary}
        </p>
      ) : null}
    </section>
  );
}

function ImportStatusBadge({
  mode,
  result,
}: {
  mode: DevelopmentEventDraft["mode"];
  result: ImportResult;
}) {
  const successLabel = mode === "replace" ? "Replaced" : "Created";
  const content = {
    ready: { label: "Ready to preview", className: "text-muted-foreground", icon: <CircleDashed className="size-3.5" aria-hidden="true" /> },
    submitting: { label: "Submitting…", className: "text-primary", icon: <Spinner /> },
    succeeded: { label: successLabel, className: "text-primary", icon: <CheckCircle2 className="size-3.5" aria-hidden="true" /> },
    duplicate: { label: "Duplicate skipped", className: "text-muted-foreground", icon: <CircleDashed className="size-3.5" aria-hidden="true" /> },
    failed: { label: "Failed", className: "text-destructive", icon: <XCircle className="size-3.5" aria-hidden="true" /> },
  }[result.status];

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${content.className}`}>
      {content.icon}
      {content.label}
    </span>
  );
}
