/**
 * Stable error codes returned by booking server functions.
 * The UI maps each code to a translated message; internals are never exposed.
 */
export const BOOKING_ERROR_CODES = [
  "VALIDATION",
  "SERVICE_NOT_FOUND",
  "DOCTOR_NOT_FOUND",
  "DOCTOR_SERVICE_MISMATCH",
  "SLOT_INVALID",
  "SLOT_PAST",
  "SLOT_OUT_OF_WINDOW",
  "SLOT_TAKEN",
  "PATIENT_CONFLICT",
  "NOT_FOUND",
  "LOCKED",
  "INVALID_STATUS",
  "CANCEL_WINDOW_PASSED",
  "RESCHEDULE_LIMIT",
  "SERVER",
  "NETWORK",
] as const;

export type BookingErrorCode = (typeof BOOKING_ERROR_CODES)[number];

export type ApiResult<T> = { ok: true; data: T } | { ok: false; code: BookingErrorCode };

export const ok = <T,>(data: T): ApiResult<T> => ({ ok: true, data });
export const fail = <T = never,>(code: BookingErrorCode): ApiResult<T> => ({ ok: false, code });

/** Errors after which the user should pick another time. */
export function isSlotError(code: BookingErrorCode): boolean {
  return code === "SLOT_TAKEN" || code === "SLOT_INVALID" || code === "SLOT_PAST" || code === "SLOT_OUT_OF_WINDOW";
}
