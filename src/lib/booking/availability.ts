import type { Doctor, Service } from "@/data/types";
import { getScheduleForDate } from "@/lib/catalog";

import type { SlotRules } from "./config";
import {
  bookingWindow,
  calculateEndTime,
  generateDaySlots,
  mergeSlots,
  rangesOverlap,
  summarizeDay,
  type BusyRange,
  type DaySummary,
  type MergedSlot,
} from "./slots";
import { dateRange, zonedDateOf, type IsoDate } from "./time";

/**
 * Availability = catalog (who works when) + busy ranges (what is booked).
 * The same functions run in the server functions (authoritative) and in tests.
 */

export type BusyByDoctor = Record<string, BusyRange[]>;

export function computeDaySlots(params: {
  service: Service;
  doctors: Doctor[];
  date: IsoDate;
  busyByDoctor: BusyByDoctor;
  rules: SlotRules;
  now: Date;
}): MergedSlot[] {
  const { service, doctors, date, busyByDoctor, rules, now } = params;
  return mergeSlots(
    doctors.map((doctor) => ({
      doctorId: doctor.id,
      slots: generateDaySlots({
        date,
        schedule: getScheduleForDate(doctor, date),
        durationMinutes: service.durationMinutes,
        bufferMinutes: doctor.schedule.bufferMinutes,
        rules,
        busy: busyByDoctor[doctor.id] ?? [],
        now,
      }),
    })),
  );
}

export function computeRangeSummary(params: {
  service: Service;
  doctors: Doctor[];
  from: IsoDate;
  to: IsoDate;
  busyByDoctor: BusyByDoctor;
  rules: SlotRules;
  now: Date;
}): Record<IsoDate, DaySummary> {
  const out: Record<IsoDate, DaySummary> = {};
  for (const date of dateRange(params.from, params.to)) {
    const slots = computeDaySlots({ ...params, date });
    const hasSchedule = params.doctors.some((d) => getScheduleForDate(d, date) !== null);
    out[date] = summarizeDay({ date, hasSchedule, slots, rules: params.rules, now: params.now });
  }
  return out;
}

export type SlotCheck =
  | { ok: true; startAt: Date; endAt: Date; blockedUntil: Date }
  | { ok: false; code: "SLOT_PAST" | "SLOT_OUT_OF_WINDOW" | "SLOT_INVALID" | "SLOT_TAKEN" };

/**
 * Server-side validation of a requested start time for one doctor.
 * Never trusts the client: the slot must be one the schedule would generate.
 */
export function checkRequestedSlot(params: {
  service: Service;
  doctor: Doctor;
  startAt: Date;
  busy: BusyRange[];
  rules: SlotRules;
  now: Date;
}): SlotCheck {
  const { service, doctor, startAt, busy, rules, now } = params;
  if (Number.isNaN(startAt.getTime())) return { ok: false, code: "SLOT_INVALID" };

  const date = zonedDateOf(startAt, rules.timeZone);
  const window = bookingWindow(rules, now);
  if (date < window.first || date > window.last) return { ok: false, code: "SLOT_OUT_OF_WINDOW" };
  if (startAt.getTime() < now.getTime() + rules.minLeadMinutes * 60_000) {
    return { ok: false, code: "SLOT_PAST" };
  }

  const candidates = generateDaySlots({
    date,
    schedule: getScheduleForDate(doctor, date),
    durationMinutes: service.durationMinutes,
    bufferMinutes: doctor.schedule.bufferMinutes,
    rules,
    busy: [],
    now,
  });
  const match = candidates.find((s) => new Date(s.startAt).getTime() === startAt.getTime());
  if (!match) return { ok: false, code: "SLOT_INVALID" };

  const endAt = calculateEndTime(startAt, service.durationMinutes);
  const blockedUntil = new Date(endAt.getTime() + doctor.schedule.bufferMinutes * 60_000);
  if (busy.some((b) => rangesOverlap(startAt.getTime(), blockedUntil.getTime(), b.start, b.end))) {
    return { ok: false, code: "SLOT_TAKEN" };
  }
  return { ok: true, startAt, endAt, blockedUntil };
}
