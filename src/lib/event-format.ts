import { EVENT_TIME_ZONE } from "@/lib/event-constants";

type DateInput = string | Date;

function toValidDate(value: DateInput): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatEventDate(
  value: DateInput,
  timeZone: string = EVENT_TIME_ZONE
): string {
  const date = toValidDate(value);
  if (!date) return "Date to be announced";

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(date);
}

export function formatEventDateTime(
  value: DateInput,
  timeZone: string = EVENT_TIME_ZONE
): string {
  const date = toValidDate(value);
  if (!date) return "Date to be announced";

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
    timeZoneName: "short",
  }).format(date);
}

export function formatEventDateShort(
  value: DateInput,
  timeZone: string = EVENT_TIME_ZONE
): string {
  const date = toValidDate(value);
  if (!date) return "TBA";

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone,
  }).format(date);
}

export function formatEventTime(
  value: DateInput,
  timeZone: string = EVENT_TIME_ZONE
): string {
  const date = toValidDate(value);
  if (!date) return "Time TBA";

  return new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
    timeZoneName: "short",
  }).format(date);
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function toDateTimeLocalValue(value: DateInput): string {
  const date = toValidDate(value);
  if (!date) return "";

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocalValue(value: string): string | null {
  if (!value.trim()) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function getDateTimeLocalMin(now: Date = new Date()): string {
  return toDateTimeLocalValue(now);
}

export function isEventPast(
  eventDate: DateInput,
  now: Date = new Date()
): boolean {
  const date = toValidDate(eventDate);
  return date !== null && date.getTime() <= now.getTime();
}

export function isEventUpcoming(
  eventDate: DateInput,
  now: Date = new Date()
): boolean {
  const date = toValidDate(eventDate);
  return date !== null && date.getTime() > now.getTime();
}
