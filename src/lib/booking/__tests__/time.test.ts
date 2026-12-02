import { describe, expect, it } from "vitest";

import { addDays, getOffsetMinutes, isIsoDate, todayIn, weekdayOf, zonedDateOf, zonedToUtc } from "../time";

describe("time helpers", () => {
  it("validates ISO dates including leap years", () => {
    expect(isIsoDate("2028-02-29")).toBe(true);
    expect(isIsoDate("2026-02-29")).toBe(false);
    expect(isIsoDate("2026-13-01")).toBe(false);
  });

  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("knows weekdays (0 = Sunday)", () => {
    expect(weekdayOf("2026-11-07")).toBe(6); // Saturday
    expect(weekdayOf("2026-11-06")).toBe(5); // Friday
  });

  it("converts Tehran wall time (UTC+03:30, no DST) to UTC", () => {
    expect(zonedToUtc("2026-11-07", 9 * 60, "Asia/Tehran")?.toISOString()).toBe("2026-11-07T05:30:00.000Z");
    expect(getOffsetMinutes(Date.UTC(2026, 6, 1), "Asia/Tehran")).toBe(210);
  });

  it("handles DST transitions (America/New_York)", () => {
    // Before / after spring-forward
    expect(zonedToUtc("2026-03-07", 9 * 60, "America/New_York")?.toISOString()).toBe("2026-03-07T14:00:00.000Z");
    expect(zonedToUtc("2026-03-09", 9 * 60, "America/New_York")?.toISOString()).toBe("2026-03-09T13:00:00.000Z");
    // 02:30 does not exist on 2026-03-08
    expect(zonedToUtc("2026-03-08", 2 * 60 + 30, "America/New_York")).toBeNull();
  });

  it("resolves the clinic-local date near midnight", () => {
    // 21:00 UTC = 00:30 next day in Tehran
    const instant = new Date("2026-11-06T21:00:00Z");
    expect(zonedDateOf(instant, "Asia/Tehran")).toBe("2026-11-07");
    expect(todayIn("UTC", instant)).toBe("2026-11-06");
  });
});
