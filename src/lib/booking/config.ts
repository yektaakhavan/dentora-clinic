/**
 * Clinic-wide scheduling settings (sample values).
 * Shared by the browser (to render availability) and the server (to enforce it).
 */
export const CLINIC_CONFIG = {
  /** IANA zone the clinic operates in. All schedules are wall-clock times in this zone. */
  timeZone: "Asia/Tehran",
  /** Granularity of offered start times. */
  slotStepMinutes: 30,
  /** Earliest bookable start = now + lead time. */
  minLeadMinutes: 120,
  /** How many days ahead patients may book (inclusive of today). */
  bookingWindowDays: 60,
  /** Cancel / reschedule allowed until this many hours before the start. */
  cancellationCutoffHours: 24,
  /** Max reschedules per appointment. */
  maxReschedules: 2,
  /** Failed phone verifications before a reference is temporarily locked. */
  maxVerificationAttempts: 5,
  lockoutMinutes: 15,
} as const;

export interface SlotRules {
  timeZone: string;
  slotStepMinutes: number;
  minLeadMinutes: number;
  bookingWindowDays: number;
}

export const DEFAULT_SLOT_RULES: SlotRules = {
  timeZone: CLINIC_CONFIG.timeZone,
  slotStepMinutes: CLINIC_CONFIG.slotStepMinutes,
  minLeadMinutes: CLINIC_CONFIG.minLeadMinutes,
  bookingWindowDays: CLINIC_CONFIG.bookingWindowDays,
};
