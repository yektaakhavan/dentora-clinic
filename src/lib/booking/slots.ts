import type { SlotRules } from "./config";
import {
  addDays,
  formatHm,
  parseHm,
  todayIn,
  zonedToUtc,
  type IsoDate,
} from "./time";

export interface TimeRange {
  start: string; // HH:mm
  end: string; // HH:mm
}

export interface DaySchedule extends TimeRange {
  breaks?: TimeRange[];
}

/** An occupied interval [start, end) in epoch milliseconds. */
export interface BusyRange {
  start: number;
  end: number;
}

export type SlotStatus = "available" | "booked" | "past";

export interface Slot {
  startAt: string; // ISO (UTC)
  endAt: string; // ISO (UTC)
  time: string; // clinic-local HH:mm
  status: SlotStatus;
}

export type DayStatus = "available" | "full" | "closed" | "past";

export interface DaySummary {
  status: DayStatus;
  availableCount: number;
}

export function calculateEndTime(startAt: Date, durationMinutes: number): Date {
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
    throw new Error("durationMinutes must be a positive number");
  }
  return new Date(startAt.getTime() + durationMinutes * 60_000);
}

export function rangesOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function bookingWindow(rules: SlotRules, now: Date): { first: IsoDate; last: IsoDate } {
  const first = todayIn(rules.timeZone, now);
  return { first, last: addDays(first, rules.bookingWindowDays - 1) };
}

export interface GenerateDaySlotsParams {
  date: IsoDate;
  schedule: DaySchedule | null | undefined;
  durationMinutes: number;
  /** Cleanup time kept free after each appointment. */
  bufferMinutes: number;
  rules: SlotRules;
  busy: BusyRange[];
  now: Date;
}

/**
 * Produces every start time a doctor could offer on `date`, with a status.
 * The occupied range of a candidate is [start, start + duration + buffer),
 * matching the database exclusion constraint on (start_at, blocked_until).
 */
export function generateDaySlots(params: GenerateDaySlotsParams): Slot[] {
  const { date, schedule, durationMinutes, bufferMinutes, rules, busy, now } = params;
  if (!schedule) return [];

  const window = bookingWindow(rules, now);
  if (date < window.first || date > window.last) return [];

  const open = parseHm(schedule.start);
  const close = parseHm(schedule.end);
  const breaks = (schedule.breaks ?? []).map((b) => [parseHm(b.start), parseHm(b.end)] as const);
  const earliest = now.getTime() + rules.minLeadMinutes * 60_000;

  const slots: Slot[] = [];
  for (let t = open; t + durationMinutes <= close; t += rules.slotStepMinutes) {
    if (breaks.some(([bs, be]) => rangesOverlap(t, t + durationMinutes, bs, be))) continue;

    const start = zonedToUtc(date, t, rules.timeZone);
    if (!start) continue; // non-existent local time (DST gap)
    const end = calculateEndTime(start, durationMinutes);
    const blockedUntil = end.getTime() + bufferMinutes * 60_000;

    let status: SlotStatus = "available";
    if (start.getTime() < earliest) status = "past";
    else if (busy.some((b) => rangesOverlap(start.getTime(), blockedUntil, b.start, b.end))) {
      status = "booked";
    }

    slots.push({
      startAt: start.toISOString(),
      endAt: end.toISOString(),
      time: formatHm(t),
      status,
    });
  }
  return slots;
}

export function summarizeDay(params: {
  date: IsoDate;
  hasSchedule: boolean;
  slots: Pick<Slot, "status">[];
  rules: SlotRules;
  now: Date;
}): DaySummary {
  const { date, hasSchedule, slots, rules, now } = params;
  const window = bookingWindow(rules, now);
  if (date < window.first) return { status: "past", availableCount: 0 };
  if (date > window.last || !hasSchedule || slots.length === 0) {
    return { status: "closed", availableCount: 0 };
  }
  const availableCount = slots.filter((s) => s.status === "available").length;
  if (availableCount > 0) return { status: "available", availableCount };
  if (slots.every((s) => s.status === "past")) return { status: "past", availableCount: 0 };
  return { status: "full", availableCount: 0 };
}

export interface MergedSlot extends Slot {
  /** Doctors free at this start time. */
  doctorIds: string[];
}

/** Combines per-doctor slots for "first available dentist" booking. */
export function mergeSlots(perDoctor: { doctorId: string; slots: Slot[] }[]): MergedSlot[] {
  const byStart = new Map<string, MergedSlot>();
  const rank: Record<SlotStatus, number> = { available: 0, booked: 1, past: 2 };
  for (const { doctorId, slots } of perDoctor) {
    for (const slot of slots) {
      const existing = byStart.get(slot.startAt);
      if (!existing) {
        byStart.set(slot.startAt, {
          ...slot,
          doctorIds: slot.status === "available" ? [doctorId] : [],
        });
        continue;
      }
      if (slot.status === "available") existing.doctorIds.push(doctorId);
      if (rank[slot.status] < rank[existing.status]) existing.status = slot.status;
    }
  }
  return [...byStart.values()].sort((a, b) => a.startAt.localeCompare(b.startAt));
}
