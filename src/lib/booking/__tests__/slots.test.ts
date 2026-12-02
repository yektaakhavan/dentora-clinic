import { describe, expect, it } from "vitest";

import type { SlotRules } from "../config";
import { calculateEndTime, generateDaySlots, mergeSlots, summarizeDay, type DaySchedule } from "../slots";

const rules: SlotRules = { timeZone: "UTC", slotStepMinutes: 30, minLeadMinutes: 120, bookingWindowDays: 60 };
const schedule: DaySchedule = { start: "09:00", end: "12:00", breaks: [{ start: "10:30", end: "11:00" }] };
const now = new Date("2026-11-01T06:00:00Z");
const base = { date: "2026-11-02", schedule, durationMinutes: 30, bufferMinutes: 0, rules, busy: [], now };

describe("calculateEndTime", () => {
  it("adds the service duration", () => {
    expect(calculateEndTime(new Date("2026-11-02T09:00:00Z"), 45).toISOString()).toBe("2026-11-02T09:45:00.000Z");
  });
  it("rejects non-positive durations", () => {
    expect(() => calculateEndTime(new Date(), 0)).toThrow();
  });
});

describe("generateDaySlots", () => {
  it("only produces times inside working hours and outside breaks", () => {
    const times = generateDaySlots(base).map((s) => s.time);
    expect(times).toEqual(["09:00", "09:30", "10:00", "11:00", "11:30"]);
  });

  it("fits the service duration before closing and breaks", () => {
    const times = generateDaySlots({ ...base, durationMinutes: 60 }).map((s) => s.time);
    expect(times).toEqual(["09:00", "09:30", "11:00"]);
  });

  it("marks booked ranges as unavailable, including the cleanup buffer", () => {
    const busy = [{ start: Date.parse("2026-11-02T09:30:00Z"), end: Date.parse("2026-11-02T10:10:00Z") }];
    const slots = generateDaySlots({ ...base, busy, bufferMinutes: 10 });
    const status = Object.fromEntries(slots.map((s) => [s.time, s.status]));
    // 09:00 + 30 min + 10 buffer = 09:40 overlaps the booking starting 09:30
    expect(status).toMatchObject({ "09:00": "booked", "09:30": "booked", "10:00": "booked", "11:00": "available" });
  });

  it("treats times within the lead time as past", () => {
    const slots = generateDaySlots({ ...base, date: "2026-11-01", now: new Date("2026-11-01T08:15:00Z") });
    const status = Object.fromEntries(slots.map((s) => [s.time, s.status]));
    expect(status["09:30"]).toBe("past"); // 08:15 + 2h = 10:15
    expect(status["11:00"]).toBe("available");
  });

  it("returns nothing outside the booking window or without a schedule", () => {
    expect(generateDaySlots({ ...base, date: "2026-10-31" })).toEqual([]);
    expect(generateDaySlots({ ...base, date: "2027-01-15" })).toEqual([]);
    expect(generateDaySlots({ ...base, schedule: null })).toEqual([]);
  });

  it("skips non-existent local times on DST days", () => {
    const slots = generateDaySlots({
      ...base,
      date: "2026-03-08",
      now: new Date("2026-03-01T00:00:00Z"),
      rules: { ...rules, timeZone: "America/New_York" },
      schedule: { start: "01:00", end: "04:00" },
    });
    expect(slots.map((s) => s.time)).not.toContain("02:00");
    expect(slots.map((s) => s.time)).not.toContain("02:30");
  });
});

describe("summarizeDay", () => {
  const sum = (slots: { status: "available" | "booked" | "past" }[], date = "2026-11-02", hasSchedule = true) =>
    summarizeDay({ date, hasSchedule, slots, rules, now });
  it("classifies days", () => {
    expect(sum([{ status: "available" }, { status: "booked" }])).toEqual({ status: "available", availableCount: 1 });
    expect(sum([{ status: "booked" }]).status).toBe("full");
    expect(sum([], "2026-11-02", false).status).toBe("closed");
    expect(sum([], "2026-10-30").status).toBe("past");
  });
});

describe("mergeSlots", () => {
  it("is available when any doctor is free and lists free doctors", () => {
    const s = (status: "available" | "booked") => ({ startAt: "2026-11-02T09:00:00.000Z", endAt: "x", time: "09:00", status });
    const merged = mergeSlots([
      { doctorId: "a", slots: [s("booked")] },
      { doctorId: "b", slots: [s("available")] },
    ]);
    expect(merged).toHaveLength(1);
    expect(merged[0]?.status).toBe("available");
    expect(merged[0]?.doctorIds).toEqual(["b"]);
  });
});
