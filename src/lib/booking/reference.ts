/** Unambiguous alphabet (no 0/O, 1/I/L). Must match REFERENCE_RE in schema.ts. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

function randomChars(count: number): string {
  const bytes = new Uint8Array(count);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return out;
}

/** Human-friendly tracking code, e.g. "DNT-7KQ2-M9XP". Not a credential on its own. */
export function generateReference(): string {
  return `DNT-${randomChars(4)}-${randomChars(4)}`;
}

/** 256-bit random secret returned once to the booking browser (base64url). */
export function generateAccessToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time string comparison for secrets of equal length. */
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function maskPhone(phone: string): string {
  if (phone.length <= 4) return "••••";
  return `${"•".repeat(Math.max(phone.length - 4, 3))}${phone.slice(-4)}`;
}

export function maskEmail(email: string): string {
  const [user = "", domain] = email.split("@");
  if (!domain) return "•••";
  return `${user.slice(0, 1)}•••@${domain}`;
}
