import { describe, expect, it } from "vitest";

import { getDoctorById, getServiceById } from "@/lib/catalog";

import { checkRequestedSlot } from "../availability";
import { buildMonthGrid, monthBounds, monthOf, toIsoDate } from "../calendar";
import type { SlotRules } from "../config";
import { isValidPhone, normalizePhone, patientSchema, referenceSchema } from "../schema";
import { canTransition, checkCancellable, checkReschedulable } from "../status";

const rules: SlotRules = { timeZone: "Asia/Tehran", slotStepMinutes: 30, minLeadMinutes: 120, bookingWindowDays: 60 };
const now = new Date("2026-11-01T05:00:00Z"); // Sun 08:30 Tehran
const service = getServiceById("general")!;
const leila = getDoctorById("leila-karimi")!; // works Sat, Sun, Mon, Wed 09–17, break 13–14

describe("checkRequestedSlot (server-side validation)", () => {
  const at = (iso: string, busy: { start: number; end: number }[] = []) =>
    checkRequestedSlot({ service, doctor: leila, startAt: new Date(iso), busy, rules, now });

  it("accepts a valid open slot", () => {
    expect(at("2026-11-02T05:30:00Z").ok).toBe(true); // Mon 09:00 Tehran
  });
  it("rejects times off the schedule grid, on days off or during breaks", () => {
    expect(at("2026-11-02T05:40:00Z")).toEqual({ ok: false, code: "SLOT_INVALID" }); // 09:10
    expect(at("2026-11-03T05:30:00Z")).toEqual({ ok: false, code: "SLOT_INVALID" }); // Tuesday
    expect(at("2026-11-02T09:30:00Z")).toEqual({ ok: false, code: "SLOT_INVALID" }); // 13:00 break
  });
  it("rejects past and out-of-window times", () => {
    expect(at("2026-11-01T05:30:00Z")).toEqual({ ok: false, code: "SLOT_PAST" }); // today 09:00 < now+2h
    expect(at("2027-02-01T05:30:00Z")).toEqual({ ok: false, code: "SLOT_OUT_OF_WINDOW" });
  });
  it("rejects a slot overlapping an existing booking", () => {
    const busy = [{ start: Date.parse("2026-11-02T05:30:00Z"), end: Date.parse("2026-11-02T06:10:00Z") }];
    expect(at("2026-11-02T05:30:00Z", busy)).toEqual({ ok: false, code: "SLOT_TAKEN" });
    expect(at("2026-11-02T06:30:00Z", busy).ok).toBe(true);
  });
});

describe("patient validation", () => {
  const valid = { name: "Sara Ahmadi", phone: "+98 912 345 6789", email: "", notes: "" };
  it("accepts valid input, including Persian names and digits", () => {
    expect(patientSchema.safeParse(valid).success).toBe(true);
    expect(patientSchema.safeParse({ ...valid, name: "سارا احمدی", phone: "۰۹۱۲۳۴۵۶۷۸۹" }).success).toBe(true);
  });
  it("returns translation keys for invalid fields", () => {
    const r = patientSchema.safeParse({ name: "", phone: "12", email: "nope", notes: "x".repeat(501) });
    expect(r.success).toBe(false);
    const keys = r.success ? [] : r.error.issues.map((i) => i.message);
    expect(keys).toEqual(expect.arrayContaining(["nameRequired", "phoneInvalid", "emailInvalid", "notesTooLong"]));
  });
  it("normalizes phone numbers", () => {
    expect(normalizePhone("۰۹۱۲ ۳۴۵-۶۷۸۹")).toBe("09123456789");
    expect(normalizePhone("+1 (555) 010-2030")).toBe("+15550102030");
    expect(isValidPhone("abc12345678")).toBe(false);
  });
  it("normalizes booking references", () => {
    expect(referenceSchema.parse(" dnt-7kq2-m9xp ")).toBe("DNT-7KQ2-M9XP");
    expect(referenceSchema.safeParse("DNT-0000-1111").success).toBe(false);
  });
});

describe("appointment status rules", () => {
  it("allows only defined transitions", () => {
    expect(canTransition("confirmed", "cancelled")).toBe(true);
    expect(canTransition("cancelled", "confirmed")).toBe(false);
    expect(canTransition("completed", "cancelled")).toBe(false);
  });
  it("enforces the 24h cancellation cutoff", () => {
    const startAt = new Date("2026-11-03T10:00:00Z");
    expect(checkCancellable({ status: "confirmed", startAt, now: new Date("2026-11-02T09:00:00Z"), cutoffHours: 24 }).ok).toBe(true);
    expect(checkCancellable({ status: "confirmed", startAt, now: new Date("2026-11-02T11:00:00Z"), cutoffHours: 24 })).toEqual({ ok: false, code: "CANCEL_WINDOW_PASSED" });
    expect(checkCancellable({ status: "cancelled", startAt, now, cutoffHours: 24 })).toEqual({ ok: false, code: "INVALID_STATUS" });
  });
  it("limits reschedules", () => {
    const startAt = new Date("2026-11-10T10:00:00Z");
    expect(checkReschedulable({ status: "confirmed", startAt, now, cutoffHours: 24, rescheduleCount: 2, maxReschedules: 2 })).toEqual({ ok: false, code: "RESCHEDULE_LIMIT" });
  });
});

describe("calendar systems", () => {
  it("maps Jalali months to Gregorian dates", () => {
    // 1 Farvardin 1405 = 21 March 2026 (Nowruz)
    expect(toIsoDate({ year: 1405, month: 1 }, 1, "persian")).toBe("2026-03-21");
    expect(monthOf("2026-11-07", "persian")).toEqual({ year: 1405, month: 8 }); // Aban
    expect(monthBounds({ year: 1405, month: 8 }, "persian")).toEqual({ from: "2026-10-23", to: "2026-11-21" });
  });
  it("builds week rows starting on the configured weekday", () => {
    const grid = buildMonthGrid({ year: 2026, month: 11 }, "gregory", 6);
    expect(grid[0]?.[0]).toBeNull(); // Nov 1 2026 is a Sunday → first cell (Saturday) empty
    expect(grid[0]?.[1]).toBe("2026-11-01");
    expect(grid.every((w) => w.length === 7)).toBe(true);
  });
});
