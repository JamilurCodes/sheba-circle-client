"use client";

import { authClient } from "@/lib/auth-client";
import {
  ApiError,
  buildApiUrl,
  isApiError,
  parseApiResponse,
  toNetworkApiError,
  type QueryValue,
} from "@/lib/api-utils";
import type {
  ApiSuccessResponse,
  CreateEventPayload,
  EventDetails,
  EventParticipant,
  EventRecord,
  UpdateEventPayload,
} from "@/types/event";

export type AuthMode = "none" | "optional" | "required";

export interface ApiFetchOptions
  extends Omit<RequestInit, "body" | "headers" | "credentials"> {
  /** "required" throws 401 when no session token exists; "optional" falls back to anonymous. */
  auth?: AuthMode;
  body?: unknown;
  headers?: HeadersInit;
  query?: Record<string, QueryValue | QueryValue[]>;
}

/**
 * Mints a short-lived JWT from Better Auth for a single request.
 * Returns null when the user has no valid session. Never persist this token.
 */
export async function getAccessToken(): Promise<string | null> {
  try {
    const { data, error } = await authClient.token();
    if (error || !data?.token) return null;
    return data.token;
  } catch {
    return null;
  }
}

/**
 * Browser-side fetch for the Sheba Circle Express API.
 * Cookies are intentionally omitted; protected requests use a Bearer JWT.
 * A 401 response is surfaced as an ApiError and is never retried automatically.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<ApiSuccessResponse<T>> {
  const {
    auth = "none",
    body,
    headers: inputHeaders,
    query,
    ...requestInit
  } = options;

  const headers = new Headers(inputHeaders);
  headers.set("Accept", "application/json");

  if (auth !== "none") {
    const token = await getAccessToken();

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    } else if (auth === "required") {
      throw new ApiError("Your session has expired. Please sign in again.", {
        status: 401,
      });
    }
  }

  let serializedBody: string | undefined;
  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    serializedBody = JSON.stringify(body);
  }

  const url = buildApiUrl(path, query);
  let response: Response;

  try {
    response = await fetch(url, {
      ...requestInit,
      method:
        requestInit.method ?? (serializedBody !== undefined ? "POST" : "GET"),
      headers,
      body: serializedBody,
      credentials: "omit",
      cache: requestInit.cache ?? "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw toNetworkApiError();
  }

  return parseApiResponse<T>(response);
}

export async function getEventById(
  eventId: string,
  options: { auth?: AuthMode } = {}
): Promise<EventDetails> {
  const { data } = await apiFetch<EventDetails>(
    `/api/events/${encodeURIComponent(eventId)}`,
    { auth: options.auth ?? "optional" }
  );

  return data;
}

export async function createEvent(
  payload: CreateEventPayload
): Promise<EventRecord> {
  const { data } = await apiFetch<EventRecord>("/api/events", {
    method: "POST",
    auth: "required",
    body: payload,
  });

  return data;
}

export async function updateEvent(
  eventId: string,
  payload: UpdateEventPayload
): Promise<EventRecord> {
  if (Object.keys(payload).length === 0) {
    throw new ApiError("Choose at least one field to update.", {
      status: 400,
    });
  }

  const { data } = await apiFetch<EventRecord>(
    `/api/events/${encodeURIComponent(eventId)}`,
    {
      method: "PATCH",
      auth: "required",
      body: payload,
    }
  );

  return data;
}

export async function deleteEvent(eventId: string): Promise<void> {
  await apiFetch<void>(`/api/events/${encodeURIComponent(eventId)}`, {
    method: "DELETE",
    auth: "required",
  });
}

export async function getMyEvents(): Promise<EventRecord[]> {
  const { data } = await apiFetch<EventRecord[]>("/api/me/events", {
    auth: "required",
  });

  return data;
}

export async function joinEvent(
  eventId: string
): Promise<EventParticipant> {
  const { data } = await apiFetch<EventParticipant>(
    `/api/events/${encodeURIComponent(eventId)}/join`,
    {
      method: "POST",
      auth: "required",
    }
  );

  return data;
}

export async function getMyJoinedEvents(): Promise<EventParticipant[]> {
  const { data } = await apiFetch<EventParticipant[]>(
    "/api/me/joined-events",
    { auth: "required" }
  );

  return data;
}

export { ApiError, isApiError };
