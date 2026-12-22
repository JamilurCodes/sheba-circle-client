import {
  buildApiUrl,
  parseApiResponse,
  toNetworkApiError,
  type QueryValue,
} from "@/lib/api-utils";
import { EVENT_LIST_DEFAULTS } from "@/lib/event-constants";
import type {
  ApiSuccessResponse,
  EventDetails,
  EventListQuery,
  EventListResult,
  EventRecord,
} from "@/types/event";

export interface ServerApiOptions {
  query?: Record<string, QueryValue | QueryValue[]>;
  /** Omit for fresh data; set a number of seconds to cache on the server. */
  revalidate?: number;
  tags?: string[];
}

/**
 * Server-side public GET helper. It never attaches authentication, cookies or
 * secrets, unlike the browser-side authenticated client in src/lib/api.ts.
 */
export async function serverApiFetch<T>(
  path: string,
  options: ServerApiOptions = {}
): Promise<ApiSuccessResponse<T>> {
  const url = buildApiUrl(path, options.query);
  const init: RequestInit & { next?: { revalidate?: number; tags?: string[] } } =
    {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "omit",
    };

  if (options.revalidate !== undefined) {
    init.next = { revalidate: options.revalidate };
    if (options.tags) init.next.tags = options.tags;
  } else {
    init.cache = "no-store";
  }

  let response: Response;

  try {
    response = await fetch(url, init);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw toNetworkApiError();
  }

  return parseApiResponse<T>(response);
}

/** Home page: up to six nearest upcoming events, soonest first. */
export async function getFeaturedUpcomingEvents(): Promise<EventRecord[]> {
  const limit = EVENT_LIST_DEFAULTS.featuredLimit;
  const { data } = await serverApiFetch<EventRecord[]>(
    "/api/events/upcoming",
    { query: { limit } }
  );

  if (!Array.isArray(data)) return [];

  return [...data]
    .sort((a, b) => {
      const first = new Date(a.eventDate).getTime();
      const second = new Date(b.eventDate).getTime();
      const firstValid = Number.isNaN(first) ? Number.POSITIVE_INFINITY : first;
      const secondValid = Number.isNaN(second)
        ? Number.POSITIVE_INFINITY
        : second;
      return firstValid - secondValid;
    })
    .slice(0, limit);
}

/** Upcoming Events page: future events with optional filters and pagination. */
export async function getUpcomingEvents(
  query: EventListQuery = {}
): Promise<EventListResult> {
  const response = await serverApiFetch<EventRecord[]>("/api/events", {
    query: {
      page: query.page,
      limit: query.limit,
      search: query.search,
      eventType: query.eventType,
    },
  });

  return {
    events: response.data,
    pagination: response.pagination ?? {
      page: query.page ?? 1,
      limit: query.limit ?? 12,
      total: response.data.length,
      totalPages: response.data.length > 0 ? 1 : 0,
    },
  };
}

/** Public event details (does not include the signed-in user's join state). */
export async function getEventDetails(
  eventId: string
): Promise<EventDetails> {
  const { data } = await serverApiFetch<EventDetails>(
    `/api/events/${encodeURIComponent(eventId)}`
  );

  return data;
}
