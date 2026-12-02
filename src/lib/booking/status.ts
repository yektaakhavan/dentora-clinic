export const APPOINTMENT_STATUSES = ["pending", "confirmed", "cancelled", "completed"] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const ACTIVE_STATUSES: readonly AppointmentStatus[] = ["pending", "confirmed"];

const TRANSITIONS: Record<AppointmentStatus, readonly AppointmentStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["cancelled", "completed"],
  cancelled: [],
  completed: [],
};

/** Mirrors the database trigger `appointments_before_update`. */
export function canTransition(from: AppointmentStatus, to: AppointmentStatus): boolean {
  return TRANSITIONS[from].includes(to);
}

export function isActiveStatus(status: AppointmentStatus): boolean {
  return ACTIVE_STATUSES.includes(status);
}

export type ChangeDenial = "INVALID_STATUS" | "CANCEL_WINDOW_PASSED" | "RESCHEDULE_LIMIT";

export function checkCancellable(params: {
  status: AppointmentStatus;
  startAt: Date;
  now: Date;
  cutoffHours: number;
}): { ok: true } | { ok: false; code: ChangeDenial } {
  if (!canTransition(params.status, "cancelled")) return { ok: false, code: "INVALID_STATUS" };
  const msUntil = params.startAt.getTime() - params.now.getTime();
  if (msUntil < params.cutoffHours * 3_600_000) return { ok: false, code: "CANCEL_WINDOW_PASSED" };
  return { ok: true };
}

export function checkReschedulable(params: {
  status: AppointmentStatus;
  startAt: Date;
  now: Date;
  cutoffHours: number;
  rescheduleCount: number;
  maxReschedules: number;
}): { ok: true } | { ok: false; code: ChangeDenial } {
  if (!isActiveStatus(params.status)) return { ok: false, code: "INVALID_STATUS" };
  const msUntil = params.startAt.getTime() - params.now.getTime();
  if (msUntil < params.cutoffHours * 3_600_000) return { ok: false, code: "CANCEL_WINDOW_PASSED" };
  if (params.rescheduleCount >= params.maxReschedules) return { ok: false, code: "RESCHEDULE_LIMIT" };
  return { ok: true };
}
