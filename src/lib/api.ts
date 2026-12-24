/**
 * Vonix Ride-Live — Typed API Client
 *
 * Provides safe request patterns for a static frontend that talks to a
 * separate backend (not in this workspace). No secrets are stored here;
 * all auth tokens and API keys must be injected by the backend at runtime
 * or handled server-side.
 *
 * Features:
 * - Idempotency keys to prevent duplicate submissions (race-condition protection)
 * - Atomic in-flight request deduplication
 * - Safe response parsing with type guards
 * - Request timeout and abort support
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
  idempotencyKey?: string; // prevents duplicate submissions
  signal?: AbortSignal;
  timeoutMs?: number;
}

export interface ApiResponse<T> {
  data: T;
  ok: boolean;
  status: number;
  error?: string;
}

// ---------------------------------------------------------------------------
// In-flight deduplication map (atomic lock per request URL + method)
// Prevents race conditions such as double form submission.
const IN_FLIGHT = new Map<string, Promise<unknown>>();

function inflightKey(method: HttpMethod, url: string, idempotencyKey?: string): string {
  return `${method} ${url} ${idempotencyKey ?? ""}`;
}

// ---------------------------------------------------------------------------
// Request builder
// ---------------------------------------------------------------------------

function buildHeaders(extra: Record<string, string> = {}): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...extra,
  };
  return headers;
}

/**
 * Performs a typed fetch request with idempotency and deduplication.
 *
 * @param url — validated URL string (use safeUrl() before passing)
 * @param options — method, body, headers, idempotency key, abort signal, timeout
 * @returns Parsed ApiResponse
 */
export async function apiRequest<T = unknown>(
  url: string,
  options: ApiRequestOptions = {},
): Promise<ApiResponse<T>> {
  const {
    method = "GET",
    body,
    headers: extraHeaders,
    idempotencyKey,
    signal: externalSignal,
    timeoutMs = 15000,
  } = options;

  const key = inflightKey(method, url, idempotencyKey);

  // Atomic deduplication: if the same request is already in flight, return it
  const existing = IN_FLIGHT.get(key);
  if (existing) {
    return (await existing) as ApiResponse<T>;
  }

  const controller = new AbortController();
  const externalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", externalAbort, { once: true });

  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const headers = buildHeaders(extraHeaders);
  if (idempotencyKey) {
    (headers as Record<string, string>)["Idempotency-Key"] = idempotencyKey;
  }

  const init: RequestInit = {
    method,
    headers,
    signal: controller.signal,
  };

  if (body && method !== "GET") {
    init.body = JSON.stringify(body);
  }

  const requestPromise = (async () => {
    try {
      const res = await fetch(url, init);
      clearTimeout(timeoutId);

      let data: unknown = null;
      const contentType = res.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        try {
          data = await res.json();
        } catch {
          data = await res.text();
        }
      } else {
        data = await res.text();
      }

      const response: ApiResponse<T> = {
        data: data as T,
        ok: res.ok,
        status: res.status,
      };

      if (!res.ok) {
        throw new ApiError(res.status, `Request failed: ${res.statusText}`, data);
      }

      return response;
    } catch (err) {
      clearTimeout(timeoutId);
      if (err instanceof ApiError) throw err;
      if (err instanceof Error && err.name === "AbortError") {
        throw new ApiError(0, "Request aborted or timed out", undefined);
      }
      throw new ApiError(0, err instanceof Error ? err.message : "Unknown error", undefined);
    } finally {
      IN_FLIGHT.delete(key);
      externalSignal?.removeEventListener("abort", externalAbort);
    }
  })();

  IN_FLIGHT.set(key, requestPromise);
  return requestPromise as Promise<ApiResponse<T>>;
}

// ---------------------------------------------------------------------------
// Convenience wrappers
// ---------------------------------------------------------------------------

export function apiGet<T>(
  url: string,
  options?: Omit<ApiRequestOptions, "method" | "body">,
): Promise<ApiResponse<T>> {
  return apiRequest<T>(url, { ...options, method: "GET" });
}

export function apiPost<T>(
  url: string,
  body: unknown,
  options?: Omit<ApiRequestOptions, "method" | "body">,
): Promise<ApiResponse<T>> {
  return apiRequest<T>(url, { ...options, method: "POST", body });
}

export function apiPut<T>(
  url: string,
  body: unknown,
  options?: Omit<ApiRequestOptions, "method" | "body">,
): Promise<ApiResponse<T>> {
  return apiRequest<T>(url, { ...options, method: "PUT", body });
}

export function apiPatch<T>(
  url: string,
  body: unknown,
  options?: Omit<ApiRequestOptions, "method" | "body">,
): Promise<ApiResponse<T>> {
  return apiRequest<T>(url, { ...options, method: "PATCH", body });
}

export function apiDelete<T>(
  url: string,
  options?: Omit<ApiRequestOptions, "method" | "body">,
): Promise<ApiResponse<T>> {
  return apiRequest<T>(url, { ...options, method: "DELETE" });
}

// ---------------------------------------------------------------------------
// Type guard helper for safe response validation
// ---------------------------------------------------------------------------

/**
 * Validates that an API response payload matches an expected shape.
 * Returns true if the guard passes, false otherwise.
 */
export function isObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function hasKey<T extends Record<string, unknown>>(
  obj: T,
  key: string,
): key is Extract<keyof T, string> {
  return key in obj;
}