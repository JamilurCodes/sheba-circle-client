import type {
  ApiFieldError,
  ApiSuccessResponse,
  Pagination,
} from "@/types/event";

export type QueryValue = string | number | boolean | null | undefined;

export interface ApiErrorInit {
  status: number;
  fieldErrors?: ApiFieldError[];
  serverMessage?: string;
  network?: boolean;
}

const STATUS_FALLBACK_MESSAGES: Record<number, string> = {
  400: "Please check the information you submitted and try again.",
  401: "Please sign in to continue.",
  403: "You do not have permission to perform this action.",
  404: "We could not find what you were looking for.",
  409: "That action conflicts with the current state. Please refresh and try again.",
  500: "Something went wrong on our server. Please try again.",
};

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: ApiFieldError[];
  readonly isNetworkError: boolean;
  readonly serverMessage?: string;

  constructor(message: string, init: ApiErrorInit) {
    super(message);
    this.name = "ApiError";
    this.status = init.status;
    this.fieldErrors = init.fieldErrors ?? [];
    this.isNetworkError = init.network ?? false;
    this.serverMessage = init.serverMessage;
  }

  get isValidationError(): boolean {
    return this.status === 400;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isConflict(): boolean {
    return this.status === 409;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();

  if (!raw) {
    throw new ApiError(
      "The API URL is not configured. Set NEXT_PUBLIC_API_URL.",
      { status: 500 }
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new ApiError(
      "NEXT_PUBLIC_API_URL must be a valid http:// or https:// URL.",
      { status: 500 }
    );
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new ApiError(
      "NEXT_PUBLIC_API_URL must use http:// or https://.",
      { status: 500 }
    );
  }

  return raw.replace(/\/+$/, "");
}

export function buildApiUrl(
  path: string,
  query?: Record<string, QueryValue | QueryValue[]>
): string {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new ApiError("API paths must be relative paths beginning with /.", {
      status: 500,
    });
  }

  const url = new URL(`${getApiBaseUrl()}${path}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      const values = Array.isArray(value) ? value : [value];

      for (const entry of values) {
        if (entry === null || entry === undefined) continue;
        if (typeof entry === "string" && entry.trim() === "") continue;
        url.searchParams.append(key, String(entry));
      }
    }
  }

  return url.toString();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function extractMessage(value: unknown): string | undefined {
  if (
    isRecord(value) &&
    typeof value.message === "string" &&
    value.message.trim()
  ) {
    return value.message.trim();
  }

  return undefined;
}

function extractFieldErrors(value: unknown): ApiFieldError[] | undefined {
  if (!Array.isArray(value)) return undefined;

  const errors: ApiFieldError[] = [];

  for (const item of value) {
    if (
      isRecord(item) &&
      typeof item.field === "string" &&
      typeof item.message === "string"
    ) {
      errors.push({ field: item.field, message: item.message });
    }
  }

  return errors.length > 0 ? errors : undefined;
}

function extractPagination(value: unknown): Pagination | undefined {
  if (!isRecord(value)) return undefined;

  const { page, limit, total, totalPages } = value;

  if (
    typeof page !== "number" ||
    typeof limit !== "number" ||
    typeof total !== "number" ||
    typeof totalPages !== "number"
  ) {
    return undefined;
  }

  return { page, limit, total, totalPages };
}

async function readResponseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text.trim()) return null;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

const GENERIC_BACKEND_MESSAGES = new Set([
  "Malformed request body. Please send valid JSON.",
  "The request could not be processed.",
  "Request body is too large.",
]);

export function apiErrorFromResponse(
  status: number,
  body?: unknown
): ApiError {
  const serverMessage = extractMessage(body);
  const fieldErrors = isRecord(body)
    ? extractFieldErrors(body.errors)
    : undefined;
  const fallback =
    STATUS_FALLBACK_MESSAGES[status] ??
    (status >= 500
      ? "Something went wrong on our server. Please try again."
      : "The request could not be completed. Please try again.");
  const serverMessageIsGeneric =
    !serverMessage ||
    GENERIC_BACKEND_MESSAGES.has(serverMessage) ||
    (status === 404 && serverMessage.startsWith("Route not found:"));
  const message =
    status >= 500 || serverMessageIsGeneric
      ? fallback
      : (serverMessage ?? fallback);

  return new ApiError(message, {
    status,
    fieldErrors,
    serverMessage,
  });
}

export function toNetworkApiError(): ApiError {
  return new ApiError(
    "Unable to reach the Sheba Circle API. Check your connection and try again.",
    { status: 0, network: true }
  );
}

export async function parseApiResponse<T>(
  response: Response
): Promise<ApiSuccessResponse<T>> {
  if (response.status === 204) {
    return { success: true, data: undefined as T };
  }

  const body = await readResponseBody(response);

  if (!response.ok) {
    throw apiErrorFromResponse(response.status, body);
  }

  if (!isRecord(body) || body.success !== true) {
    throw new ApiError(
      "We received an unexpected response from the server.",
      { status: 500 }
    );
  }

  const result: ApiSuccessResponse<T> = {
    success: true,
    data: body.data as T,
  };

  const message = extractMessage(body);
  if (message) result.message = message;

  const pagination = extractPagination(body.pagination);
  if (pagination) result.pagination = pagination;

  return result;
}
