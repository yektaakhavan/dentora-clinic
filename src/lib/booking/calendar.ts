import { jalaaliMonthLength, toGregorian, toJalaali } from "jalaali-js";

import { formatIsoDate, parseIsoDate, weekdayOf, type IsoDate } from "./time";

/**
 * Calendar systems are independent from UI language: Persian UI can show the
 * Gregorian calendar and English UI can show the Jalali (Solar Hijri) calendar.
 * Dates are always exchanged as Gregorian ISO strings; only the grid differs.
 */
export type CalendarSystem = "gregory" | "persian";

export interface MonthRef {
  year: number;
  month: number; // 1-12 in the given calendar system
}

export function monthOf(date: IsoDate, calendar: CalendarSystem): MonthRef {
  const [y, m, d] = parseIsoDate(date);
  if (calendar === "gregory") return { year: y, month: m };
  const j = toJalaali(y, m, d);
  return { year: j.jy, month: j.jm };
}

export function addMonths(ref: MonthRef, delta: number): MonthRef {
  const index = ref.year * 12 + (ref.month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function compareMonths(a: MonthRef, b: MonthRef): number {
  return a.year * 12 + a.month - (b.year * 12 + b.month);
}

/** Converts a day of a month in `calendar` to a Gregorian ISO date. */
export function toIsoDate(ref: MonthRef, day: number, calendar: CalendarSystem): IsoDate {
  if (calendar === "gregory") return formatIsoDate(ref.year, ref.month, day);
  const g = toGregorian(ref.year, ref.month, day);
  return formatIsoDate(g.gy, g.gm, g.gd);
}

export function daysInMonth(ref: MonthRef, calendar: CalendarSystem): number {
  if (calendar === "gregory") return new Date(Date.UTC(ref.year, ref.month, 0)).getUTCDate();
  return jalaaliMonthLength(ref.year, ref.month);
}

export function monthDates(ref: MonthRef, calendar: CalendarSystem): IsoDate[] {
  const n = daysInMonth(ref, calendar);
  return Array.from({ length: n }, (_, i) => toIsoDate(ref, i + 1, calendar));
}

/** First and last ISO date of a month (useful for availability queries). */
export function monthBounds(ref: MonthRef, calendar: CalendarSystem): { from: IsoDate; to: IsoDate } {
  return { from: toIsoDate(ref, 1, calendar), to: toIsoDate(ref, daysInMonth(ref, calendar), calendar) };
}

/**
 * Weeks of the month as rows of 7 cells; `null` pads days outside the month.
 * `weekStartsOn`: 0 = Sunday … 6 = Saturday.
 */
export function buildMonthGrid(
  ref: MonthRef,
  calendar: CalendarSystem,
  weekStartsOn: number,
): (IsoDate | null)[][] {
  const dates = monthDates(ref, calendar);
  const lead = (weekdayOf(toIsoDate(ref, 1, calendar)) - weekStartsOn + 7) % 7;
  const cells: (IsoDate | null)[] = [...Array<null>(lead).fill(null), ...dates];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (IsoDate | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Ordered weekday numbers for column headers. */
export function weekdayOrder(weekStartsOn: number): number[] {
  return Array.from({ length: 7 }, (_, i) => (weekStartsOn + i) % 7);
}

export function intlLocaleTag(uiLocale: "en" | "fa", calendar: CalendarSystem): string {
  const base = uiLocale === "fa" ? "fa-IR" : "en-US";
  return `${base}-u-ca-${calendar}`;
}

/** Noon UTC keeps calendar dates stable when formatted with timeZone "UTC". */
export function isoToUtcNoon(date: IsoDate): Date {
  const [y, m, d] = parseIsoDate(date);
  return new Date(Date.UTC(y, m - 1, d, 12));
}

export function formatMonthLabel(
  ref: MonthRef,
  calendar: CalendarSystem,
  uiLocale: "en" | "fa",
): string {
  const first = toIsoDate(ref, 1, calendar);
  return new Intl.DateTimeFormat(intlLocaleTag(uiLocale, calendar), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(isoToUtcNoon(first));
}

export function formatDayNumber(
  date: IsoDate,
  calendar: CalendarSystem,
  uiLocale: "en" | "fa",
): string {
  return new Intl.DateTimeFormat(intlLocaleTag(uiLocale, calendar), {
    day: "numeric",
    timeZone: "UTC",
  }).format(isoToUtcNoon(date));
}

export function formatWeekday(
  weekday: number,
  uiLocale: "en" | "fa",
  width: "narrow" | "short" | "long",
): string {
  // 2023-01-01 was a Sunday.
  const date = new Date(Date.UTC(2023, 0, 1 + weekday, 12));
  return new Intl.DateTimeFormat(uiLocale === "fa" ? "fa-IR" : "en-US", {
    weekday: width,
    timeZone: "UTC",
  }).format(date);
}
