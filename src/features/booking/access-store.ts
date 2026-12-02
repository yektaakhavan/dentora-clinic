/**
 * Keeps the one-time access token of a booking made in this browser tab.
 * sessionStorage (tab-scoped, cleared when the tab closes) holds only the
 * random token — never name, phone or other personal data.
 */
const key = (reference: string) => `dentora-access:${reference}`;

export function saveAccessToken(reference: string, token: string) {
  try {
    sessionStorage.setItem(key(reference), token);
  } catch {
    /* storage unavailable: the user can still verify with their phone */
  }
}

export function readAccessToken(reference: string): string | null {
  try {
    return sessionStorage.getItem(key(reference));
  } catch {
    return null;
  }
}
