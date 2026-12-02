/**
 * Time-zone aware date helpers built on Intl only (no runtime dependency).
 *
 * Conventions:
 * - `IsoDate` is a calendar date "YYYY-MM-DD" in the clinic's zone (not an instant).
 * - Instants are `Date` objects / ISO strings in UTC.
 * - Minutes-of-day are integers from 0 to 1440 in clinic wall-clock time.
 */
export type IsoDate = string;

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isIsoDate(value: string): boolean {
  const m = ISO_DATE_RE.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

export function parseIsoDate(value: IsoDate): [number, number, number] {
  const m = ISO_DATE_RE.exec(value);
  if (!m) throw new Error(`Invalid ISO date: ${value}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

export function formatIsoDate(year: number, month: number, day: number): IsoDate {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addDays(date: IsoDate, days: number): IsoDate {
  const [y, m, d] = parseIsoDate(date);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return formatIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

/** 0 = Sunday … 6 = Saturday */
export function weekdayOf(date: IsoDate): number {
  const [y, m, d] = parseIsoDate(date);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function diffDays(from: IsoDate, to: IsoDate): number {
  const [y1, m1, d1] = parseIsoDate(from);
  const [y2, m2, d2] = parseIsoDate(to);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

export function dateRange(from: IsoDate, to: IsoDate): IsoDate[] {
  const out: IsoDate[] = [];
  const n = diffDays(from, to);
  for (let i = 0; i <= n; i++) out.push(addDays(from, i));
  return out;
}

export function parseHm(value: string): number {
  const m = /^(\d{2}):(\d{2})$/.exec(value);
  if (!m) throw new Error(`Invalid HH:mm: ${value}`);
  return Number(m[1]) * 60 + Number(m[2]);
}

export function formatHm(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();
const WEEKDAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function partsFormatter(timeZone: string): Intl.DateTimeFormat {
  let f = formatterCache.get(timeZone);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
    });
    formatterCache.set(timeZone, f);
  }
  return f;
}

export function getZonedParts(instant: Date | number, timeZone: string): ZonedParts {
  const parts = partsFormatter(timeZone).formatToParts(instant);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "0";
  const hour = Number(get("hour")) % 24;
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour,
    minute: Number(get("minute")),
    second: Number(get("second")),
    weekday: WEEKDAYS[get("weekday")] ?? 0,
  };
}

/** Offset of `timeZone` from UTC at `instant`, in minutes (e.g. +210 for Tehran). */
export function getOffsetMinutes(instant: number, timeZone: string): number {
  const p = getZonedParts(instant, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const truncated = Math.floor(instant / 1000) * 1000;
  return Math.round((asUtc - truncated) / 60_000);
}

/**
 * Converts a clinic wall-clock time to a UTC instant.
 * Returns `null` when the local time does not exist (DST spring-forward gap).
 */
export function zonedToUtc(date: IsoDate, minutesOfDay: number, timeZone: string): Date | null {
  const [y, m, d] = parseIsoDate(date);
  const naive = Date.UTC(y, m - 1, d, 0, minutesOfDay);
  const offset1 = getOffsetMinutes(naive, timeZone);
  let utc = naive - offset1 * 60_000;
  const offset2 = getOffsetMinutes(utc, timeZone);
  if (offset2 !== offset1) utc = naive - offset2 * 60_000;

  const check = getZonedParts(utc, timeZone);
  const expected = new Date(naive);
  if (
    check.year !== expected.getUTCFullYear() ||
    check.month !== expected.getUTCMonth() + 1 ||
    check.day !== expected.getUTCDate() ||
    check.hour * 60 + check.minute !== expected.getUTCHours() * 60 + expected.getUTCMinutes()
  ) {
    return null;
  }
  return new Date(utc);
}

/** Clinic-local calendar date of an instant. */
export function zonedDateOf(instant: Date | number, timeZone: string): IsoDate {
  const p = getZonedParts(instant, timeZone);
  return formatIsoDate(p.year, p.month, p.day);
}

/** Clinic-local minutes-of-day of an instant. */
export function zonedMinutesOf(instant: Date | number, timeZone: string): number {
  const p = getZonedParts(instant, timeZone);
  return p.hour * 60 + p.minute;
}

export function todayIn(timeZone: string, now: Date = new Date()): IsoDate {
  return zonedDateOf(now, timeZone);
}

/** UTC instant for the start of a clinic-local day (first existing minute). */
export function startOfZonedDay(date: IsoDate, timeZone: string): Date {
  for (let m = 0; m < 180; m += 15) {
    const d = zonedToUtc(date, m, timeZone);
    if (d) return d;
  }
  throw new Error(`Cannot resolve start of day ${date} in ${timeZone}`);
}
