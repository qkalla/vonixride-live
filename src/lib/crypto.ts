/**
 * Vonix Ride-Live — Cryptographic Utilities (Client-Side Safe Patterns)
 *
 * Provides HMAC-SHA256 utilities for verifying webhook/event signatures.
 * IMPORTANT: All signing keys and secrets must live server-side only.
 * This module exposes verification helpers that the frontend can use when
 * the backend publishes public verification data; it never holds private keys.
 */

// ---------------------------------------------------------------------------
// HMAC-SHA256 helpers
// ---------------------------------------------------------------------------

/**
 * Computes an HMAC-SHA256 digest using the Web Crypto API.
 * Returns a lowercase hex string.
 *
 * @param key — secret key (Uint8Array). Must never be hardcoded in frontend.
 * @param data — message to sign
 */
export async function hmacSha256(key: Uint8Array, data: string | Uint8Array): Promise<string> {
  const msg = typeof data === "string" ? new TextEncoder().encode(data) : data;
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    key as BufferSource,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, msg as BufferSource);
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hex;
}

/**
 * Converts a hex string to Uint8Array.
 */
export function hexToBytes(hex: string): Uint8Array {
  if (!/^[0-9a-fA-F]+$/.test(hex)) throw new Error("Invalid hex string");
  if (hex.length % 2 !== 0) throw new Error("Hex string must have even length");
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

/**
 * Converts a string to Uint8Array (UTF-8).
 */
export function strToBytes(input: string): Uint8Array {
  return new TextEncoder().encode(input);
}

// ---------------------------------------------------------------------------
// Timing-safe comparison
// ---------------------------------------------------------------------------

/**
 * Compares two strings in constant time to prevent timing attacks.
 * Returns true if they are equal. Both inputs are compared as raw bytes.
 *
 * WARNING: Never compare secrets that exist in frontend code. Use this only
 * when both values are derived at runtime (e.g., verifying a signature where
 * the expected value was computed from a public payload + server-provided key).
 */
export function timingSafeEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const ba = strToBytes(a);
  const bb = strToBytes(b);
  if (ba.length !== bb.length) return false;
  let result = 0;
  for (let i = 0; i < ba.length; i++) {
    result |= ba[i] ^ bb[i];
  }
  return result === 0;
}

// ---------------------------------------------------------------------------
// HMAC signature verification
// ---------------------------------------------------------------------------

/**
 * Verifies an HMAC-SHA256 signature against a payload using a secret key.
 * Uses timing-safe comparison.
 *
 * @param secret — HMAC secret key (Uint8Array or hex string)
 * @param payload — raw payload string or bytes
 * @param signature — expected signature hex string
 */
export async function verifyHmacSha256(
  secret: Uint8Array | string,
  payload: string | Uint8Array,
  signature: string,
): Promise<boolean> {
  const key = typeof secret === "string" ? hexToBytes(secret) : secret;
  const expected = await hmacSha256(key, payload);
  return timingSafeEqual(expected, signature);
}

/**
 * Extracts and verifies a webhook signature from standard headers.
 * Looks for common header names: `x-signature`, `x-hub-signature-256`,
 * `vonix-signature`. The signature may be prefixed with `sha256=`.
 *
 * @param headers — Headers-like object with .get()
 * @param payload — raw body string
 * @param secret — HMAC secret
 */
export async function verifyWebhookSignature(
  headers: { get(name: string): string | null },
  payload: string,
  secret: Uint8Array | string,
): Promise<boolean> {
  const sig =
    headers.get("vonix-signature") ??
    headers.get("x-signature") ??
    headers.get("x-hub-signature-256") ??
    "";

  // Strip optional `sha256=` prefix
  const cleanSig = sig.replace(/^sha256=/i, "");

  if (!cleanSig) return false;

  return verifyHmacSha256(secret, payload, cleanSig);
}

// ---------------------------------------------------------------------------
// Idempotency key generator
// ---------------------------------------------------------------------------

/**
 * Generates a cryptographically random idempotency key for POST/PUT/PATCH
 * requests to prevent duplicate processing on retry.
 */
export function generateIdempotencyKey(): string {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}