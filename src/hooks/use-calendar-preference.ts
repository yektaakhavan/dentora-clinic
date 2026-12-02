import { useCallback, useSyncExternalStore } from "react";

import type { CalendarSystem } from "@/lib/booking/calendar";
import { LOCALE_META, type Locale } from "@/lib/i18n/config";

/**
 * Calendar system preference (Gregorian / Solar Hijri), stored per UI locale.
 * Independent from language: a Persian reader may prefer Gregorian and vice versa.
 * Non-sensitive, so localStorage is appropriate.
 */
const listeners = new Set<() => void>();
const keyFor = (locale: Locale) => `dentora-calendar-${locale}`;

function read(locale: Locale): CalendarSystem {
  try {
    const saved = localStorage.getItem(keyFor(locale));
    if (saved === "gregory" || saved === "persian") return saved;
  } catch {
    /* ignore */
  }
  return LOCALE_META[locale].defaultCalendar;
}

export function useCalendarPreference(locale: Locale): [CalendarSystem, (c: CalendarSystem) => void] {
  const subscribe = useCallback((cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }, []);
  const calendar = useSyncExternalStore(
    subscribe,
    () => read(locale),
    () => LOCALE_META[locale].defaultCalendar,
  );
  const setCalendar = useCallback(
    (next: CalendarSystem) => {
      try {
        localStorage.setItem(keyFor(locale), next);
      } catch {
        /* ignore */
      }
      listeners.forEach((l) => l());
    },
    [locale],
  );
  return [calendar, setCalendar];
}
