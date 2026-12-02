import { intlLocaleTag, isoToUtcNoon, type CalendarSystem } from "@/lib/booking/calendar";
import type { IsoDate } from "@/lib/booking/time";

import { LOCALE_META, type Locale } from "./config";

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(LOCALE_META[locale].intl).format(value);
}

export function formatCurrency(value: number, currency: string, locale: Locale): string {
  return new Intl.NumberFormat(LOCALE_META[locale].intl, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

/** A calendar date (no time) such as "Saturday, 8 November 2026". */
export function formatCalendarDate(
  date: IsoDate,
  locale: Locale,
  calendar: CalendarSystem,
  style: "long" | "medium" | "short" = "long",
): string {
  const opts: Intl.DateTimeFormatOptions =
    style === "long"
      ? { weekday: "long", day: "numeric", month: "long", year: "numeric" }
      : style === "medium"
        ? { weekday: "short", day: "numeric", month: "short" }
        : { day: "numeric", month: "short" };
  return new Intl.DateTimeFormat(intlLocaleTag(locale, calendar), { ...opts, timeZone: "UTC" }).format(
    isoToUtcNoon(date),
  );
}

/** Date of an instant in a given zone. */
export function formatInstantDate(
  instant: string | Date,
  locale: Locale,
  calendar: CalendarSystem,
  timeZone: string,
): string {
  return new Intl.DateTimeFormat(intlLocaleTag(locale, calendar), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(new Date(instant));
}

export function formatTime(instant: string | Date, locale: Locale, timeZone: string): string {
  return new Intl.DateTimeFormat(LOCALE_META[locale].intl, {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(new Date(instant));
}

/** "HH:mm" wall-clock label without a date (e.g. working hours). */
export function formatClock(hm: string, locale: Locale): string {
  const [h, m] = hm.split(":").map(Number);
  return new Intl.DateTimeFormat(LOCALE_META[locale].intl, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2023, 0, 1, h, m)));
}

export function formatDateTime(
  instant: string | Date,
  locale: Locale,
  calendar: CalendarSystem,
  timeZone: string,
): string {
  return new Intl.DateTimeFormat(intlLocaleTag(locale, calendar), {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(new Date(instant));
}

export function formatTimeZoneName(timeZone: string, locale: Locale): string {
  const parts = new Intl.DateTimeFormat(LOCALE_META[locale].intl, {
    timeZone,
    timeZoneName: "shortOffset",
  }).formatToParts(new Date());
  return parts.find((p) => p.type === "timeZoneName")?.value ?? timeZone;
}

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}
