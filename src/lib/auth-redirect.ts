export const DEFAULT_AUTH_CALLBACK_URL = "/";

const CALLBACK_BASE_URL = "http://sheba-circle.local";
const UNSAFE_CALLBACK_CHARS = /[\\\u0000-\u001F\u007F]/;

function hasUnsafeEncoding(value: string): boolean {
  try {
    const decoded = decodeURIComponent(value);

    return (
      decoded.startsWith("//") ||
      /[\\\u0000-\u001F\u007F]/.test(decoded)
    );
  } catch {
    return true;
  }
}

/**
 * Returns a safe, same-origin relative path for post-auth navigation.
 * External URLs, protocol-relative URLs, backslashes, encoded variants and
 * control characters all fall back to the homepage.
 */
export function safeCallbackUrl(
  value: string | null | undefined
): string {
  if (typeof value !== "string" || !value) {
    return DEFAULT_AUTH_CALLBACK_URL;
  }

  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    UNSAFE_CALLBACK_CHARS.test(value) ||
    hasUnsafeEncoding(value)
  ) {
    return DEFAULT_AUTH_CALLBACK_URL;
  }

  try {
    const parsed = new URL(value, CALLBACK_BASE_URL);

    if (
      parsed.origin !== CALLBACK_BASE_URL ||
      parsed.username ||
      parsed.password ||
      !parsed.pathname.startsWith("/") ||
      parsed.pathname.startsWith("//")
    ) {
      return DEFAULT_AUTH_CALLBACK_URL;
    }
  } catch {
    return DEFAULT_AUTH_CALLBACK_URL;
  }

  return value;
}

/**
 * Builds an auth page link and only carries callbackUrl when it is a valid
 * non-default destination, keeping ordinary login/register URLs clean.
 */
export function authCallbackHref(
  path: "/login" | "/register",
  callbackUrl: string | null | undefined
): string {
  const safeCallback = safeCallbackUrl(callbackUrl);

  if (safeCallback === DEFAULT_AUTH_CALLBACK_URL) {
    return path;
  }

  return `${path}?callbackUrl=${encodeURIComponent(safeCallback)}`;
}
