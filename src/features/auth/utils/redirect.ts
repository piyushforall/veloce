export const DEFAULT_POST_AUTH_REDIRECT = "/";

/**
 * Returns true only for safe same-origin relative paths starting with a single '/'.
 */
export function isSafeRelativeRedirect(candidate: string): boolean {
  if (!candidate || candidate.length > 2048) {
    return false;
  }

  const trimmed = candidate.trim();
  if (trimmed !== candidate) {
    return false;
  }

  // Reject control characters, backslashes, and non-root-relative paths.
  if (/[\u0000-\u001f\u007f\\]/.test(trimmed)) {
    return false;
  }

  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return false;
  }

  // Reject encoded slash/backslash prefixes that could normalize to protocol-relative URLs.
  try {
    const decoded = decodeURIComponent(trimmed);
    if (decoded.startsWith("//") || decoded.includes("\\")) {
      return false;
    }
  } catch {
    return false;
  }

  // Verify URL resolution stays on the dummy origin without escaping via host/protocol.
  try {
    const base = "https://veloce.local";
    const resolved = new URL(trimmed, base);
    if (resolved.origin !== base) {
      return false;
    }
  } catch {
    return false;
  }

  return true;
}

/**
 * Resolves a configurable post-authentication redirect path, falling back to a safe relative path.
 */
export function resolveSafeRedirectPath(
  target: string | null | undefined,
  fallback: string = DEFAULT_POST_AUTH_REDIRECT
): string {
  const safeFallback = isSafeRelativeRedirect(fallback)
    ? fallback
    : DEFAULT_POST_AUTH_REDIRECT;

  if (!target) {
    return safeFallback;
  }

  const trimmed = target.trim();
  return isSafeRelativeRedirect(trimmed) ? trimmed : safeFallback;
}
