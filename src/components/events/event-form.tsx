"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarPlus,
  ChevronDown,
  Save,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { EventImagePreview } from "@/components/events/event-image-preview";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  createEvent,
  isApiError,
  updateEvent,
  type ApiError,
} from "@/lib/api";
import { authCallbackHref } from "@/lib/auth-redirect";
import { EVENT_FIELD_LIMITS, EVENT_TYPES } from "@/lib/event-constants";
import {
  fromDateTimeLocalValue,
  getDateTimeLocalMin,
  toDateTimeLocalValue,
} from "@/lib/event-format";
import {
  isEventType,
  validateEventDate,
  validateEventDescription,
  validateEventDraft,
  validateEventImageUrl,
  validateEventLocation,
  validateEventTitle,
  validateEventType,
  type EventFieldName,
  type EventValidationErrors,
} from "@/lib/event-validation";
import { cn } from "@/lib/utils";
import type {
  CreateEventPayload,
  EventRecord,
  EventType,
  UpdateEventPayload,
} from "@/types/event";

interface EventFormValues {
  title: string;
  description: string;
  eventType: EventType | "";
  imageUrl: string;
  location: string;
  eventDate: string;
}

interface FormError {
  message: string;
  showSignIn?: boolean;
}

interface EventFormProps {
  /** When provided, the form edits this event and sends only changed fields. */
  event?: EventRecord;
  /** Hide the outer card chrome when the form is hosted inside a dialog. */
  embedded?: boolean;
  onUpdated?: (event: EventRecord) => void;
  onCancel?: () => void;
  onSubmittingChange?: (submitting: boolean) => void;
  onEventUnavailable?: (eventId: string) => void;
}

const INITIAL_VALUES: EventFormValues = {
  title: "",
  description: "",
  eventType: "",
  imageUrl: "",
  location: "",
  eventDate: "",
};

const FIELD_ORDER: readonly EventFieldName[] = [
  "title",
  "description",
  "eventType",
  "imageUrl",
  "location",
  "eventDate",
];

const FIELD_IDS: Record<EventFieldName, string> = {
  title: "event-title",
  description: "event-description",
  eventType: "event-type",
  imageUrl: "event-image-url",
  location: "event-location",
  eventDate: "event-date",
};

const INPUT_CLASS =
  "h-11 rounded-xl bg-background px-3.5 text-base md:text-sm dark:bg-input/30";

const SELECT_CLASS =
  "h-11 w-full appearance-none rounded-xl border border-input bg-background px-3.5 pr-9 text-base text-foreground transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40";

const OUTLINE_ACTION_CLASS =
  "h-11 w-full justify-center gap-2 rounded-xl bg-background px-5 text-sm font-semibold sm:w-auto";

const CREATE_FALLBACK_ERROR =
  "We couldn't create your event right now. Please try again in a moment.";
const UPDATE_FALLBACK_ERROR =
  "We couldn't update your event right now. Please try again in a moment.";

function isEventFieldName(value: string): value is EventFieldName {
  return (FIELD_ORDER as readonly string[]).includes(value);
}

function describedBy(field: EventFieldName, hasError: boolean): string {
  const descriptionId = `${FIELD_IDS[field]}-description`;
  const errorId = `${FIELD_IDS[field]}-error`;
  return hasError ? `${descriptionId} ${errorId}` : descriptionId;
}

function toFormValues(event?: EventRecord): EventFormValues {
  if (!event) return INITIAL_VALUES;

  return {
    title: event.title ?? "",
    description: event.description ?? "",
    eventType: isEventType(event.eventType) ? event.eventType : "",
    imageUrl: event.imageUrl ?? "",
    location: event.location ?? "",
    eventDate: toDateTimeLocalValue(event.eventDate),
  };
}

function getValidationErrors(
  values: EventFormValues
): EventValidationErrors {
  const eventDate = fromDateTimeLocalValue(values.eventDate);

  return validateEventDraft({
    ...values,
    eventDate: eventDate ?? values.eventDate,
  });
}

function getFieldValidationError(
  field: EventFieldName,
  values: EventFormValues
): string | undefined {
  switch (field) {
    case "title":
      return validateEventTitle(values.title);
    case "description":
      return validateEventDescription(values.description);
    case "eventType":
      return validateEventType(values.eventType);
    case "imageUrl":
      return validateEventImageUrl(values.imageUrl);
    case "location":
      return validateEventLocation(values.location);
    case "eventDate": {
      const eventDate = fromDateTimeLocalValue(values.eventDate);
      if (!eventDate) {
        return values.eventDate.trim()
          ? "Choose a valid event date and time."
          : "Choose an event date and time.";
      }
      return validateEventDate(eventDate);
    }
  }
}

function getChangedFields(
  values: EventFormValues,
  originalValues: EventFormValues
): EventFieldName[] {
  const changed: EventFieldName[] = [];

  for (const field of FIELD_ORDER) {
    if (field === "eventDate") {
      if (values.eventDate !== originalValues.eventDate) {
        changed.push(field);
      }
    } else if (values[field].trim() !== originalValues[field].trim()) {
      changed.push(field);
    }
  }

  return changed;
}

function getEditFieldError(
  field: EventFieldName,
  values: EventFormValues,
  originalValues: EventFormValues
): string | undefined {
  const changedFields = getChangedFields(values, originalValues);
  if (!changedFields.includes(field)) return undefined;
  return getFieldValidationError(field, values);
}

function getEditValidationErrors(
  values: EventFormValues,
  originalValues: EventFormValues
): EventValidationErrors {
  const errors: EventValidationErrors = {};

  for (const field of getChangedFields(values, originalValues)) {
    const message = getFieldValidationError(field, values);
    if (message) errors[field] = message;
  }

  return errors;
}

function buildUpdatePayload(
  values: EventFormValues,
  originalValues: EventFormValues
): UpdateEventPayload {
  const payload: UpdateEventPayload = {};

  for (const field of getChangedFields(values, originalValues)) {
    switch (field) {
      case "title":
        payload.title = values.title.trim();
        break;
      case "description":
        payload.description = values.description.trim();
        break;
      case "eventType":
        if (isEventType(values.eventType)) {
          payload.eventType = values.eventType;
        }
        break;
      case "imageUrl":
        payload.imageUrl = values.imageUrl.trim();
        break;
      case "location":
        payload.location = values.location.trim();
        break;
      case "eventDate": {
        const eventDate = fromDateTimeLocalValue(values.eventDate);
        if (eventDate) {
          payload.eventDate = eventDate;
        }
        break;
      }
    }
  }

  return payload;
}

function getServerFieldErrors(error: ApiError): EventValidationErrors {
  const mapped: EventValidationErrors = {};

  for (const item of error.fieldErrors) {
    if (isEventFieldName(item.field) && item.message.trim()) {
      mapped[item.field] = item.message.trim();
    }
  }

  if (Object.keys(mapped).length > 0 || !error.serverMessage) {
    return mapped;
  }

  // The backend's request validator joins Zod issues into one message in the
  // form "field: message; field: message". Map those back onto the fields.
  for (const part of error.serverMessage.split(";")) {
    const separator = part.indexOf(":");
    if (separator <= 0) continue;

    const field = part.slice(0, separator).trim();
    const message = part.slice(separator + 1).trim();

    if (isEventFieldName(field) && message) {
      mapped[field] = message;
    }
  }

  return mapped;
}

function CharacterCounter({
  length,
  max,
}: {
  length: number;
  max: number;
}) {
  const isOverLimit = length > max;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "shrink-0 text-xs font-medium tabular-nums",
        isOverLimit ? "text-destructive" : "text-muted-foreground"
      )}
    >
      {length}/{max}
    </span>
  );
}

function RequiredMarker() {
  return (
    <>
      <span aria-hidden="true" className="text-destructive">
        *
      </span>
      <span className="sr-only"> (required)</span>
    </>
  );
}

export function EventForm({
  event,
  embedded = false,
  onUpdated,
  onCancel,
  onSubmittingChange,
  onEventUnavailable,
}: EventFormProps = {}) {
  const router = useRouter();
  const isEdit = Boolean(event);
  const originalValues = toFormValues(event);

  const [values, setValues] = useState<EventFormValues>(() =>
    toFormValues(event)
  );
  const [errors, setErrors] = useState<EventValidationErrors>({});
  const [formError, setFormError] = useState<FormError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitLockRef = useRef(false);
  const dateInputRef = useRef<HTMLInputElement>(null);

  // Set the date minimum after mount so it always uses the visitor's local
  // timezone rather than the server's timezone during hydration.
  useEffect(() => {
    const input = dateInputRef.current;
    if (input) {
      input.min = getDateTimeLocalMin();
    }
  }, []);

  const focusField = (field: EventFieldName) => {
    const element = document.getElementById(FIELD_IDS[field]);
    if (element instanceof HTMLElement) {
      element.focus();
    }
  };

  const handleFieldChange = (field: EventFieldName, value: string) => {
    const nextValues = { ...values, [field]: value } as EventFormValues;
    setValues(nextValues);

    if (formError) {
      setFormError(null);
    }

    if (errors[field]) {
      const nextMessage = isEdit
        ? getEditFieldError(field, nextValues, originalValues)
        : getValidationErrors(nextValues)[field];

      setErrors((previous) => {
        const next = { ...previous };
        if (nextMessage) {
          next[field] = nextMessage;
        } else {
          delete next[field];
        }
        return next;
      });
    }
  };

  const handleFieldBlur = (field: EventFieldName) => {
    const message = isEdit
      ? getEditFieldError(field, values, originalValues)
      : getValidationErrors(values)[field];

    setErrors((previous) => {
      const next = { ...previous };
      if (message) {
        next[field] = message;
      } else {
        delete next[field];
      }
      return next;
    });
  };

  const handleSubmit = async (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();

    if (submitLockRef.current) return;

    if (isEdit && event) {
      const updatePayload = buildUpdatePayload(values, originalValues);

      if (Object.keys(updatePayload).length === 0) {
        toast.info("No changes to save yet.");
        return;
      }

      const nextErrors = getEditValidationErrors(values, originalValues);
      const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field]);

      if (firstInvalidField) {
        setErrors(nextErrors);
        setFormError(null);
        focusField(firstInvalidField);
        toast.error("Please fix the highlighted fields before saving.");
        return;
      }

      const payload = buildUpdatePayload(values, originalValues);
      if (Object.keys(payload).length === 0) {
        toast.info("No changes to save yet.");
        return;
      }

      submitLockRef.current = true;
      setIsSubmitting(true);
      onSubmittingChange?.(true);
      setErrors({});
      setFormError(null);

      try {
        const updated = await updateEvent(event._id, payload);
        const updatedTitle = updated?.title?.trim() || values.title.trim();

        toast.success("Event updated successfully!", {
          description: updatedTitle
            ? `“${updatedTitle}” has been updated.`
            : "Your changes have been saved.",
        });

        onUpdated?.(updated);
      } catch (error) {
        submitLockRef.current = false;
        setIsSubmitting(false);
        onSubmittingChange?.(false);

        if (!isApiError(error)) {
          setFormError({ message: UPDATE_FALLBACK_ERROR });
          toast.error(UPDATE_FALLBACK_ERROR);
          return;
        }

        if (error.isNotFound) {
          const message =
            "This event is no longer available. It may have already been deleted.";
          setFormError({ message });
          toast.error(message);
          onEventUnavailable?.(event._id);
          return;
        }

        if (error.isForbidden) {
          const message =
            "You can only edit events that you created. This event may belong to another organiser.";
          setFormError({ message });
          toast.error(message);
          return;
        }

        const mappedErrors = error.isValidationError
          ? getServerFieldErrors(error)
          : {};

        if (Object.keys(mappedErrors).length > 0) {
          setErrors(mappedErrors);
          const firstMappedField = FIELD_ORDER.find(
            (field) => mappedErrors[field]
          );
          if (firstMappedField) {
            focusField(firstMappedField);
          }

          const message =
            "Some details were not accepted by the server. Please review the highlighted fields and try again.";
          setFormError({ message });
          toast.error(message);
          return;
        }

        const message =
          error.message.trim() ||
          (error.isNetworkError
            ? "Unable to reach the Sheba Circle API. Check your connection and try again."
            : error.isUnauthorized
              ? "Your session has expired. Please sign in again to update this event."
              : UPDATE_FALLBACK_ERROR);

        setFormError({ message, showSignIn: error.isUnauthorized });
        toast.error(message);
      }
      return;
    }

    const nextErrors = getValidationErrors(values);
    const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field]);

    if (firstInvalidField) {
      setErrors(nextErrors);
      setFormError(null);
      focusField(firstInvalidField);
      toast.error("Please fix the highlighted fields before publishing.");
      return;
    }

    const eventDate = fromDateTimeLocalValue(values.eventDate);
    if (!eventDate) {
      setErrors({ eventDate: "Choose a valid event date and time." });
      focusField("eventDate");
      return;
    }

    if (!isEventType(values.eventType)) {
      setErrors({ eventType: "Choose an event type." });
      focusField("eventType");
      return;
    }

    // Only these six fields are sent. Creator details and timestamps are
    // assigned by the backend from the authenticated session.
    const payload: CreateEventPayload = {
      title: values.title.trim(),
      description: values.description.trim(),
      eventType: values.eventType,
      imageUrl: values.imageUrl.trim(),
      location: values.location.trim(),
      eventDate,
    };

    submitLockRef.current = true;
    setIsSubmitting(true);
    onSubmittingChange?.(true);
    setErrors({});
    setFormError(null);

    try {
      const created = await createEvent(payload);
      const createdTitle = created?.title?.trim();

      toast.success("Event created successfully!", {
        description: createdTitle
          ? `“${createdTitle}” is now live on Upcoming Events.`
          : "Taking you to Upcoming Events…",
      });

      setValues(INITIAL_VALUES);
      setErrors({});
      setFormError(null);

      router.push("/events");
      router.refresh();
    } catch (error) {
      submitLockRef.current = false;
      setIsSubmitting(false);
      onSubmittingChange?.(false);

      if (!isApiError(error)) {
        setFormError({ message: CREATE_FALLBACK_ERROR });
        toast.error(CREATE_FALLBACK_ERROR);
        return;
      }

      const mappedErrors = error.isValidationError
        ? getServerFieldErrors(error)
        : {};

      if (Object.keys(mappedErrors).length > 0) {
        setErrors(mappedErrors);
        const firstMappedField = FIELD_ORDER.find(
          (field) => mappedErrors[field]
        );
        if (firstMappedField) {
          focusField(firstMappedField);
        }

        const message =
          "Some details were not accepted by the server. Please review the highlighted fields and try again.";
        setFormError({ message });
        toast.error(message);
        return;
      }

      const message =
        error.message.trim() ||
        (error.isNetworkError
          ? "Unable to reach the Sheba Circle API. Check your connection and try again."
          : error.isUnauthorized
            ? "Your session has expired. Please sign in again to create an event."
            : CREATE_FALLBACK_ERROR);

      setFormError({ message, showSignIn: error.isUnauthorized });
      toast.error(message);
    }
  };

  const titleLength = values.title.length;
  const descriptionLength = values.description.length;
  const locationLength = values.location.length;
  const isFormDisabled = isSubmitting;
  const hasChanges = !isEdit || getChangedFields(values, originalValues).length > 0;
  const isSubmitDisabled = isFormDisabled || (isEdit && !hasChanges);
  const signInHref = authCallbackHref(
    "/login",
    isEdit ? "/manage-events" : "/create-event"
  );

  const form = (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label={isEdit ? "Edit event" : "Create event"}
    >
      <FieldGroup className="gap-6">
        <Field data-invalid={Boolean(errors.title)}>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor={FIELD_IDS.title}>
              Event title <RequiredMarker />
            </FieldLabel>
            <CharacterCounter
              length={titleLength}
              max={EVENT_FIELD_LIMITS.title.max}
            />
          </div>
          <Input
            id={FIELD_IDS.title}
            name="title"
            type="text"
            value={values.title}
            onChange={(event) =>
              handleFieldChange("title", event.target.value)
            }
            onBlur={() => handleFieldBlur("title")}
            placeholder="e.g. Winter Clothes Distribution in Mirpur"
            autoComplete="off"
            disabled={isFormDisabled}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={describedBy("title", Boolean(errors.title))}
            className={INPUT_CLASS}
          />
          <FieldDescription id={`${FIELD_IDS.title}-description`}>
            Make it clear and specific. Use between{" "}
            {EVENT_FIELD_LIMITS.title.min} and{" "}
            {EVENT_FIELD_LIMITS.title.max} characters.
          </FieldDescription>
          {errors.title ? (
            <FieldError id={`${FIELD_IDS.title}-error`}>
              {errors.title}
            </FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors.description)}>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor={FIELD_IDS.description}>
              Event description <RequiredMarker />
            </FieldLabel>
            <CharacterCounter
              length={descriptionLength}
              max={EVENT_FIELD_LIMITS.description.max}
            />
          </div>
          <Textarea
            id={FIELD_IDS.description}
            name="description"
            rows={7}
            value={values.description}
            onChange={(event) =>
              handleFieldChange("description", event.target.value)
            }
            onBlur={() => handleFieldBlur("description")}
            placeholder="Describe the activity, what volunteers will do, what to bring, and what to expect."
            disabled={isFormDisabled}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={describedBy(
              "description",
              Boolean(errors.description)
            )}
            className="min-h-44 rounded-xl bg-background px-3.5 py-3 text-base leading-6 md:text-sm dark:bg-input/30"
          />
          <FieldDescription id={`${FIELD_IDS.description}-description`}>
            Explain the plan and what to expect. Use between{" "}
            {EVENT_FIELD_LIMITS.description.min} and{" "}
            {EVENT_FIELD_LIMITS.description.max} characters.
          </FieldDescription>
          {errors.description ? (
            <FieldError id={`${FIELD_IDS.description}-error`}>
              {errors.description}
            </FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors.eventType)}>
          <FieldLabel htmlFor={FIELD_IDS.eventType}>
            Event category <RequiredMarker />
          </FieldLabel>
          <div className="relative">
            <select
              id={FIELD_IDS.eventType}
              name="eventType"
              value={values.eventType}
              onChange={(event) =>
                handleFieldChange("eventType", event.target.value)
              }
              onBlur={() => handleFieldBlur("eventType")}
              disabled={isFormDisabled}
              aria-invalid={Boolean(errors.eventType)}
              aria-describedby={describedBy(
                "eventType",
                Boolean(errors.eventType)
              )}
              className={SELECT_CLASS}
            >
              <option value="" disabled>
                Select a category
              </option>
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
          <FieldDescription id={`${FIELD_IDS.eventType}-description`}>
            Pick the type that best describes your activity.
          </FieldDescription>
          {errors.eventType ? (
            <FieldError id={`${FIELD_IDS.eventType}-error`}>
              {errors.eventType}
            </FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(errors.imageUrl)}>
          <FieldLabel htmlFor={FIELD_IDS.imageUrl}>
            Event image URL <RequiredMarker />
          </FieldLabel>
          <Input
            id={FIELD_IDS.imageUrl}
            name="imageUrl"
            type="url"
            inputMode="url"
            value={values.imageUrl}
            onChange={(event) =>
              handleFieldChange("imageUrl", event.target.value)
            }
            onBlur={() => handleFieldBlur("imageUrl")}
            placeholder="https://images.example.com/community-event.jpg"
            autoComplete="url"
            spellCheck={false}
            disabled={isFormDisabled}
            aria-invalid={Boolean(errors.imageUrl)}
            aria-describedby={describedBy(
              "imageUrl",
              Boolean(errors.imageUrl)
            )}
            className={INPUT_CLASS}
          />
          <FieldDescription id={`${FIELD_IDS.imageUrl}-description`}>
            Paste a direct image link starting with http:// or https://. A
            live preview appears below.
          </FieldDescription>
          {errors.imageUrl ? (
            <FieldError id={`${FIELD_IDS.imageUrl}-error`}>
              {errors.imageUrl}
            </FieldError>
          ) : null}
          <div className="mt-1 space-y-2">
            <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              Live preview
            </p>
            <EventImagePreview
              url={values.imageUrl}
              title={values.title}
            />
          </div>
        </Field>

        <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
          <Field data-invalid={Boolean(errors.location)}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor={FIELD_IDS.location}>
                Event location <RequiredMarker />
              </FieldLabel>
              <CharacterCounter
                length={locationLength}
                max={EVENT_FIELD_LIMITS.location.max}
              />
            </div>
            <Input
              id={FIELD_IDS.location}
              name="location"
              type="text"
              value={values.location}
              onChange={(event) =>
                handleFieldChange("location", event.target.value)
              }
              onBlur={() => handleFieldBlur("location")}
              placeholder="e.g. Dhanmondi Lake, Dhaka"
              autoComplete="off"
              disabled={isFormDisabled}
              aria-invalid={Boolean(errors.location)}
              aria-describedby={describedBy(
                "location",
                Boolean(errors.location)
              )}
              className={INPUT_CLASS}
            />
            <FieldDescription id={`${FIELD_IDS.location}-description`}>
              Include the area and a landmark. Use between{" "}
              {EVENT_FIELD_LIMITS.location.min} and{" "}
              {EVENT_FIELD_LIMITS.location.max} characters.
            </FieldDescription>
            {errors.location ? (
              <FieldError id={`${FIELD_IDS.location}-error`}>
                {errors.location}
              </FieldError>
            ) : null}
          </Field>

          <Field data-invalid={Boolean(errors.eventDate)}>
            <FieldLabel htmlFor={FIELD_IDS.eventDate}>
              Event date and time <RequiredMarker />
            </FieldLabel>
            <Input
              ref={dateInputRef}
              id={FIELD_IDS.eventDate}
              name="eventDate"
              type="datetime-local"
              value={values.eventDate}
              onChange={(event) =>
                handleFieldChange("eventDate", event.target.value)
              }
              onBlur={() => handleFieldBlur("eventDate")}
              onFocus={(event) => {
                event.currentTarget.min = getDateTimeLocalMin();
              }}
              disabled={isFormDisabled}
              aria-invalid={Boolean(errors.eventDate)}
              aria-describedby={describedBy(
                "eventDate",
                Boolean(errors.eventDate)
              )}
              className={INPUT_CLASS}
            />
            <FieldDescription id={`${FIELD_IDS.eventDate}-description`}>
              {isEdit
                ? "Keep the existing date, or choose a new future date and time in your local timezone."
                : "Choose a future date and time in your local timezone."}
            </FieldDescription>
            {errors.eventDate ? (
              <FieldError id={`${FIELD_IDS.eventDate}-error`}>
                {errors.eventDate}
              </FieldError>
            ) : null}
          </Field>
        </div>
      </FieldGroup>

      <div className="mt-8 space-y-4 border-t border-border/70 pt-6">
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
          >
            <AlertCircle
              className="mt-1 size-4 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0 space-y-1">
              <p className="wrap-break-word">{formError.message}</p>
              {formError.showSignIn ? (
                <p>
                  <Link
                    href={signInHref}
                    className="font-semibold underline underline-offset-4"
                  >
                    Sign in again to continue
                  </Link>
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          {isEdit && !hasChanges && !isSubmitting ? (
            <p
              aria-live="polite"
              className="text-xs leading-5 text-muted-foreground sm:mr-auto"
            >
              No changes to save yet.
            </p>
          ) : null}

          {isEdit ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isFormDisabled}
              onClick={onCancel}
              className={OUTLINE_ACTION_CLASS}
            >
              Cancel
            </Button>
          ) : (
            <Link
              href="/events"
              aria-disabled={isFormDisabled}
              onClick={(event) => {
                if (isFormDisabled) event.preventDefault();
              }}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                OUTLINE_ACTION_CLASS,
                isFormDisabled && "pointer-events-none opacity-50"
              )}
            >
              Cancel
            </Link>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitDisabled}
            aria-busy={isFormDisabled}
            className="h-11 w-full gap-2 rounded-xl px-6 text-sm font-semibold shadow-lg shadow-primary/20 sm:w-auto"
          >
            {isFormDisabled ? (
              <>
                <Spinner />
                {isEdit ? "Saving changes…" : "Publishing event…"}
              </>
            ) : isEdit ? (
              <>
                <Save className="size-4" aria-hidden="true" />
                Save Changes
              </>
            ) : (
              <>
                <CalendarPlus className="size-4" aria-hidden="true" />
                Publish Event
              </>
            )}
          </Button>
        </div>

        <p className="flex items-start gap-2 text-xs leading-5 text-muted-foreground sm:justify-end sm:text-right">
          <Sparkles
            className="mt-0.5 size-3.5 shrink-0 text-brand-accent-foreground dark:text-brand-accent"
            aria-hidden="true"
          />
          <span>
            {isEdit
              ? "Only the fields you change are sent to the server."
              : "Your signed-in account details are added automatically as the event organiser."}
          </span>
        </p>
      </div>
    </form>
  );

  if (embedded) {
    return <div className="px-5 py-6 sm:px-6">{form}</div>;
  }

  return (
    <Card className="gap-0 overflow-hidden rounded-2xl py-0 shadow-lg shadow-primary/5 ring-1 ring-foreground/10">
      <div className="border-b border-border/70 bg-muted/30 px-5 py-5 sm:px-7 sm:py-6">
        <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
          New event
        </p>
        <h2
          id="create-event-form-heading"
          className="mt-1.5 font-heading text-2xl font-semibold"
        >
          Share the event details
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Fields marked with{" "}
          <span className="font-medium text-destructive">*</span> are required.
          Your event will be published to Upcoming Events right away.
        </p>
      </div>

      <CardContent className="px-5 py-6 sm:px-7 sm:py-7">{form}</CardContent>
    </Card>
  );
}
