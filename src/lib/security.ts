/**
 * Vonix Ride-Live — Frontend Security Utilities
 *
 * Provides input validation, sanitization, and safe output encoding for the
 * static website. No secrets, tokens, or decryption keys are stored here.
 * All server-side secrets must remain on the backend (separate workspace).
 */

// ---------------------------------------------------------------------------
// HTML escaping — safe output encoding to prevent XSS
// ---------------------------------------------------------------------------

const ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
  "/": "&#x2F;",
  "`": "&#x60;",
  "=": "&#x3D;",
};

const UNESCAPE_MAP: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#x27;": "'",
  "&#x2F;": "/",
  "&#x60;": "`",
  "&#x3D;": "=",
};

const ESCAPE_RE = /[&<>"'`/=]/g;
const UNESCAPE_RE = /&(amp|lt|gt|quot|#x27|#x2F|#x60|#x3D);/g;

/**
 * Escapes a string for safe insertion into HTML text content.
 * Use this instead of innerHTML / dangerouslySetInnerHTML with untrusted data.
 */
export function htmlEscape(input: string): string {
  if (typeof input !== "string") return "";
  return input.replace(ESCAPE_RE, (ch) => ESCAPE_MAP[ch] ?? ch);
}

/**
 * Reverses htmlEscape. Only for trusted data that was previously escaped.
 */
export function htmlUnescape(input: string): string {
  if (typeof input !== "string") return "";
  return input.replace(UNESCAPE_RE, (entity) => UNESCAPE_MAP[entity] ?? entity);
}

/**
 * Sets text content on an element safely without using innerHTML.
 * Prevents XSS by using textContent only.
 */
export function setSafeText(element: HTMLElement | null, text: string): void {
  if (!element) return;
  element.textContent = htmlEscape(text);
}
// ---------------------------------------------------------------------------
// URL validation & sanitization
// ---------------------------------------------------------------------------

/**
 * Allowed external URL schemes. Everything else is rejected.
 */
const ALLOWED_SCHEMES = ["https:", "http:", "mailto:", "tel:"];

/**
 * Validates that a URL string uses an allowed scheme and is well-formed.
 * Returns the sanitized URL or null if invalid.
 */
export function safeUrl(input: string | null | undefined): string | null {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    if (!ALLOWED_SCHEMES.includes(url.protocol)) return null;
    // Reject URLs with credentials
    if (url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * Validates a mailto: link and returns a safe href value.
 */
export function safeMailto(email: string): string | null {
  if (!isValidEmail(email)) return null;
  return `mailto:${encodeURIComponent(email)}`;
}

// ---------------------------------------------------------------------------
// Input validation
// ---------------------------------------------------------------------------

/**
 * Email validation — simple RFC-compliant enough check.
 */
export function isValidEmail(input: string): boolean {
  if (typeof input !== "string") return false;
  const trimmed = input.trim();
  if (!trimmed) return false;
  if (trimmed.length > 254) return false;
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0 || atIndex === trimmed.length - 1) return false;
  const domain = trimmed.slice(atIndex + 1);
  if (!domain.includes(".")) return false;
  if (domain.startsWith(".") || domain.endsWith(".")) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

/**
 * Phone validation — supports +374 Armenia format and international E.164.
 * Strips spaces/dashes before validating digit count.
 */
export function isValidPhone(input: string): boolean {
  if (typeof input !== "string") return false;
  const digits = input.replace(/[^+\d]/g, "");
  // Must start with + and have 7-15 digits (E.164)
  if (!digits.startsWith("+")) return false;
  const numDigits = digits.slice(1).length;
  return numDigits >= 7 && numDigits <= 15;
}

/**
 * Formats an Armenian phone number as +374 XX XXX XXXX.
 * Best-effort formatting; returns the input unchanged if not parseable.
 */
export function formatPhoneAm(input: string): string {
  if (typeof input !== "string") return input;
  const digits = input.replace(/[^\d]/g, "");
  if (digits.startsWith("374") && digits.length === 10) {
    return `+374 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  if (digits.startsWith("0") && digits.length === 9) {
    return `+374 ${digits.slice(1, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  if (digits.length === 8) {
    return `+374 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
  }
  return input;
}

// ---------------------------------------------------------------------------
// Storage namespacing
// ---------------------------------------------------------------------------

const STORAGE_PREFIX = "vonix.";
const MAX_STORAGE_ITEM_BYTES = 50 * 1024; // 50 KB per item

/**
 * Namespaced sessionStorage wrapper with size guard.
 */
export const session = {
  get<T>(key: string): T | null {
    try {
      const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  set<T>(key: string, value: T): boolean {
    try {
      const raw = JSON.stringify(value);
      if (raw.length > MAX_STORAGE_ITEM_BYTES) return false;
      sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, raw);
      return true;
    } catch {
      return false;
    }
  },
  remove(key: string): void {
    try {
      sessionStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    } catch {}
  },
  clear(): void {
    try {
      Object.keys(sessionStorage)
        .filter((k) => k.startsWith(STORAGE_PREFIX))
        .forEach((k) => sessionStorage.removeItem(k));
    } catch {}
  },
};

/**
 * Namespaced localStorage wrapper with size guard.
 */
export const local = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  set<T>(key: string, value: T): boolean {
    try {
      const raw = JSON.stringify(value);
      if (raw.length > MAX_STORAGE_ITEM_BYTES) return false;
      localStorage.setItem(`${STORAGE_PREFIX}${key}`, raw);
      return true;
    } catch {
      return false;
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${key}`);
    } catch {}
  },
  clear(): void {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(STORAGE_PREFIX))
        .forEach((k) => localStorage.removeItem(k));
    } catch {}
  },
};
/**
 * Validates an AMD currency amount (positive number, max 2 decimal places).
 */
export function isValidAmdAmount(input: string | number): boolean {
  const n = typeof input === "string" ? parseFloat(input.replace(/[^\d.-]/g, "")) : input;
  if (!Number.isFinite(n)) return false;
  if (n < 0) return false;
  // Max 2 decimal places
  return Number(n.toFixed(2)) === n;
}

/**
 * Sanitizes a string for safe use as a CSS class or data attribute value.
 * Removes anything that isn't alphanumeric, dash, or underscore.
 */
export function safeAttrValue(input: string): string {
  if (typeof input !== "string") return "";
  return input.replace(/[^a-zA-Z0-9_-]/g, "");
}

/**
 * Strips potential script/HTML content from a plain string for safe display.
 * Does NOT html-escape — use htmlEscape for that. This removes tags entirely.
 */
export function stripTags(input: string): string {
  if (typeof input !== "string") return "";
  return input.replace(/<[^>]*>/g, "");
}