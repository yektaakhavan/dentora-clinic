import type { CalendarSystem } from "@/lib/booking/calendar";

export const LOCALES = ["en", "fa"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export const LOCALE_META: Record<
  Locale,
  { dir: "ltr" | "rtl"; intl: string; label: string; defaultCalendar: CalendarSystem; weekStartsOn: number; ogLocale: string }
> = {
  en: { dir: "ltr", intl: "en-US", label: "English", defaultCalendar: "gregory", weekStartsOn: 6, ogLocale: "en_US" },
  fa: { dir: "rtl", intl: "fa-IR", label: "فارسی", defaultCalendar: "persian", weekStartsOn: 6, ogLocale: "fa_IR" },
};

/** "/en/doctors/x?y" → "/fa/doctors/x?y". Keeps the user on the equivalent page. */
export function swapLocaleInPath(href: string, to: Locale): string {
  const [path = "/", ...rest] = href.split(/(?=[?#])/);
  const segments = path.split("/");
  if (isLocale(segments[1])) segments[1] = to;
  else segments.splice(1, 0, to);
  const next = segments.join("/").replace(/\/$/, "") || `/${to}`;
  return next + rest.join("");
}
