import { EVENT_FIELD_LIMITS, EVENT_TYPES } from "@/lib/event-constants";
import type { EventType } from "@/types/event";

export interface EventDraftInput {
  title: string;
  description: string;
  eventType: string;
  imageUrl: string;
  location: string;
  eventDate: string | Date;
}

export type EventFieldName =
  | "title"
  | "description"
  | "eventType"
  | "imageUrl"
  | "location"
  | "eventDate";

export type EventValidationErrors = Partial<Record<EventFieldName, string>>;

export const EVENT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

export function isValidEventId(value: string): boolean {
  return EVENT_ID_PATTERN.test(value);
}

export function isEventType(value: unknown): value is EventType {
  return (
    typeof value === "string" &&
    (EVENT_TYPES as readonly string[]).includes(value)
  );
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function validateTextLength(
  value: string,
  label: string,
  limits: { min: number; max: number }
): string | undefined {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return `${label} is required.`;
  }

  if (trimmed.length < limits.min) {
    return `${label} must be at least ${limits.min} characters.`;
  }

  if (trimmed.length > limits.max) {
    return `${label} must be at most ${limits.max} characters.`;
  }

  return undefined;
}

export function validateEventTitle(value: string): string | undefined {
  return validateTextLength(value, "Title", EVENT_FIELD_LIMITS.title);
}

export function validateEventDescription(
  value: string
): string | undefined {
  return validateTextLength(
    value,
    "Description",
    EVENT_FIELD_LIMITS.description
  );
}

export function validateEventLocation(value: string): string | undefined {
  return validateTextLength(value, "Location", EVENT_FIELD_LIMITS.location);
}

export function validateEventType(value: string): string | undefined {
  if (!value.trim()) {
    return "Choose an event type.";
  }

  if (!isEventType(value)) {
    return "Choose a valid event type.";
  }

  return undefined;
}

export function validateEventImageUrl(value: string): string | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return "Image URL is required.";
  }

  if (!isHttpUrl(trimmed)) {
    return "Image URL must be a valid http:// or https:// URL.";
  }

  return undefined;
}

export function validateEventDate(
  value: string | Date,
  now: Date = new Date()
): string | undefined {
  if (typeof value === "string" && value.trim().length === 0) {
    return "Choose an event date and time.";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Choose a valid event date and time.";
  }

  if (date.getTime() <= now.getTime()) {
    return "Event date must be in the future.";
  }

  return undefined;
}

export function validateEventDraft(
  values: EventDraftInput,
  now: Date = new Date()
): EventValidationErrors {
  const errors: EventValidationErrors = {};

  const titleError = validateEventTitle(values.title);
  if (titleError) errors.title = titleError;

  const descriptionError = validateEventDescription(values.description);
  if (descriptionError) errors.description = descriptionError;

  const eventTypeError = validateEventType(values.eventType);
  if (eventTypeError) errors.eventType = eventTypeError;

  const imageUrlError = validateEventImageUrl(values.imageUrl);
  if (imageUrlError) errors.imageUrl = imageUrlError;

  const locationError = validateEventLocation(values.location);
  if (locationError) errors.location = locationError;

  const eventDateError = validateEventDate(values.eventDate, now);
  if (eventDateError) errors.eventDate = eventDateError;

  return errors;
}
