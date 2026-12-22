import { EVENT_LIST_DEFAULTS, EVENT_TYPES } from "@/lib/event-constants";
import { isEventType } from "@/lib/event-validation";
import type { EventListQuery, EventType } from "@/types/event";

export type EventsSearchParamValue = string | string[] | undefined;
export type EventsSearchParams = Record<string, EventsSearchParamValue>;

export interface EventsQuery extends EventListQuery {
  page: number;
  limit: number;
}

export interface ParsedEventsQuery {
  query: EventsQuery;
  searchInput: string;
  eventTypeInput: EventType | "";
  errors: string[];
}

const MAX_PAGE = 1_000_000;
const MAX_SEARCH_PARAM_LABEL_LENGTH = 40;

function readSingleString(
  value: EventsSearchParamValue,
  fieldLabel: string,
  errors: string[]
): string | undefined {
  if (value === undefined) return undefined;

  if (Array.isArray(value)) {
    errors.push(`${fieldLabel} was provided more than once.`);
    return undefined;
  }

  return value;
}

/**
 * Normalizes the public /events URL parameters before they reach the API.
 * Invalid values fall back to safe defaults and are reported so the page can
 * explain the problem instead of forwarding a malformed request.
 */
export function parseEventsSearchParams(
  params: EventsSearchParams
): ParsedEventsQuery {
  const errors: string[] = [];

  let page: number = EVENT_LIST_DEFAULTS.page;
  const rawPage = readSingleString(params.page, "Page", errors);
  if (rawPage !== undefined) {
    const trimmed = rawPage.trim();

    if (trimmed !== "") {
      if (!/^\d+$/.test(trimmed)) {
        errors.push("Page must be a positive whole number.");
      } else {
        const parsed = Number(trimmed);

        if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > MAX_PAGE) {
          errors.push(`Page must be a whole number between 1 and ${MAX_PAGE}.`);
        } else {
          page = parsed;
        }
      }
    }
  }

  let limit: number = EVENT_LIST_DEFAULTS.limit;
  const rawLimit = readSingleString(params.limit, "Results per page", errors);
  if (rawLimit !== undefined) {
    const trimmed = rawLimit.trim();

    if (trimmed !== "") {
      if (!/^\d+$/.test(trimmed)) {
        errors.push(
          `Results per page must be a whole number between 1 and ${EVENT_LIST_DEFAULTS.maxLimit}.`
        );
      } else {
        const parsed = Number(trimmed);

        if (!Number.isSafeInteger(parsed) || parsed < 1) {
          errors.push(
            `Results per page must be a whole number between 1 and ${EVENT_LIST_DEFAULTS.maxLimit}.`
          );
        } else {
          limit = Math.min(parsed, EVENT_LIST_DEFAULTS.maxLimit);
        }
      }
    }
  }

  let eventType: EventType | undefined;
  let eventTypeInput: EventType | "" = "";
  const rawEventType = readSingleString(
    params.eventType,
    "Event type",
    errors
  );
  if (rawEventType !== undefined) {
    const trimmed = rawEventType.trim();

    if (trimmed !== "") {
      if (isEventType(trimmed)) {
        eventType = trimmed;
        eventTypeInput = trimmed;
      } else {
        const label =
          trimmed.length > MAX_SEARCH_PARAM_LABEL_LENGTH
            ? `${trimmed.slice(0, MAX_SEARCH_PARAM_LABEL_LENGTH)}…`
            : trimmed;
        errors.push(
          `"${label}" is not a supported event type. Supported types are: ${EVENT_TYPES.join(", ")}.`
        );
      }
    }
  }

  let search: string | undefined;
  let searchInput = "";
  const rawSearch = readSingleString(params.search, "Search", errors);
  if (rawSearch !== undefined) {
    const trimmed = rawSearch.trim();

    if (trimmed !== "") {
      search = trimmed;
      searchInput = trimmed;
    }
  }

  return {
    query: { page, limit, search, eventType },
    searchInput,
    eventTypeInput,
    errors,
  };
}

/** Builds a canonical /events URL, omitting defaults and empty filters. */
export function buildEventsHref(query: Partial<EventsQuery>): string {
  const params = new URLSearchParams();
  const search = query.search?.trim();

  if (search) params.set("search", search);
  if (query.eventType && isEventType(query.eventType)) {
    params.set("eventType", query.eventType);
  }
  if (
    query.limit !== undefined &&
    query.limit !== EVENT_LIST_DEFAULTS.limit
  ) {
    params.set("limit", String(query.limit));
  }
  if (query.page !== undefined && query.page > 1) {
    params.set("page", String(query.page));
  }

  const searchString = params.toString();
  return searchString ? `/events?${searchString}` : "/events";
}

export function hasEventsFilters(
  query: Pick<EventsQuery, "search" | "eventType">
): boolean {
  return Boolean(query.search?.trim() || query.eventType);
}
