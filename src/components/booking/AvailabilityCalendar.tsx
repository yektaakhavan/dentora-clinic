import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { useBookingWindow, useRangeAvailability } from "@/features/booking/hooks";
import { useCalendarPreference } from "@/hooks/use-calendar-preference";
import {
  addMonths,
  buildMonthGrid,
  compareMonths,
  formatDayNumber,
  formatMonthLabel,
  formatWeekday,
  monthBounds,
  monthDates,
  monthOf,
  weekdayOrder,
  type MonthRef,
} from "@/lib/booking/calendar";
import type { DayStatus } from "@/lib/booking/slots";
import { addDays, todayIn, weekdayOf, type IsoDate } from "@/lib/booking/time";
import { CLINIC_CONFIG } from "@/lib/booking/config";
import { LOCALE_META } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/context";
import { formatCalendarDate } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

const LIMITED_THRESHOLD = 3;

export function CalendarSystemToggle() {
  const { locale, m } = useI18n();
  const [calendar, setCalendar] = useCalendarPreference(locale);
  return (
    <div role="group" aria-label={m.booking.date.calendar} className="inline-flex rounded-full bg-muted p-1 text-xs font-semibold">
      {(["gregory", "persian"] as const).map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={calendar === c}
          onClick={() => setCalendar(c)}
          className="rounded-full px-3 py-1.5 text-muted-foreground transition-colors aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-soft"
        >
          {c === "gregory" ? m.booking.date.gregorian : m.booking.date.persian}
        </button>
      ))}
    </div>
  );
}

export function AvailabilityCalendar({
  serviceId,
  doctorId,
  selected,
  onSelect,
}: {
  serviceId: string;
  doctorId: string | null;
  selected: IsoDate | null;
  onSelect: (date: IsoDate) => void;
}) {
  const { locale, dir, m, n } = useI18n();
  const [calendar] = useCalendarPreference(locale);
  const window = useBookingWindow();
  const today = todayIn(CLINIC_CONFIG.timeZone);
  const weekStart = LOCALE_META[locale].weekStartsOn;

  const [focused, setFocused] = useState<IsoDate>(selected ?? window.first);
  const [month, setMonth] = useState<MonthRef>(() => monthOf(selected ?? window.first, calendar));
  const pendingFocus = useRef(false);
  const cells = useRef(new Map<IsoDate, HTMLButtonElement>());

  // Switching calendar systems keeps the same focused day visible.
  useEffect(() => {
    setMonth(monthOf(focused, calendar));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calendar]);

  const minMonth = monthOf(window.first, calendar);
  const maxMonth = monthOf(window.last, calendar);
  const bounds = monthBounds(month, calendar);
  const from = bounds.from < window.first ? window.first : bounds.from;
  const to = bounds.to > window.last ? window.last : bounds.to;

  const query = useRangeAvailability({ serviceId, doctorId, from, to });
  const weeks = useMemo(() => buildMonthGrid(month, calendar, weekStart), [month, calendar, weekStart]);
  const datesInMonth = useMemo(() => monthDates(month, calendar), [month, calendar]);

  const statusOf = (date: IsoDate): { status: DayStatus | "loading"; count: number } => {
    if (date < window.first) return { status: "past", count: 0 };
    if (date > window.last) return { status: "closed", count: 0 };
    if (!query.data) return { status: "loading", count: 0 };
    const d = query.data.days[date];
    return d ? { status: d.status, count: d.availableCount } : { status: "closed", count: 0 };
  };

  const tabTarget = datesInMonth.includes(focused) ? focused : (datesInMonth.find((d) => d >= window.first) ?? datesInMonth[0]);

  useEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    cells.current.get(focused)?.focus();
  }, [focused, month]);

  const moveFocus = (date: IsoDate) => {
    const clamped = date < window.first ? window.first : date > window.last ? window.last : date;
    pendingFocus.current = true;
    setFocused(clamped);
    const target = monthOf(clamped, calendar);
    if (compareMonths(target, month) !== 0) setMonth(target);
  };

  const changeMonth = (delta: number) => {
    const next = addMonths(month, delta);
    if (compareMonths(next, minMonth) < 0 || compareMonths(next, maxMonth) > 0) return;
    setMonth(next);
    const first = monthDates(next, calendar).find((d) => d >= window.first);
    if (first) setFocused(first);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, date: IsoDate) => {
    const col = (weekdayOf(date) - weekStart + 7) % 7;
    const rtl = dir === "rtl";
    const map: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: 7,
      ArrowUp: -7,
      Home: -col,
      End: 6 - col,
      PageDown: 28,
      PageUp: -28,
    };
    const delta = map[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    moveFocus(addDays(date, delta));
  };

  const statusLabel = (status: DayStatus | "loading", count: number) => {
    switch (status) {
      case "available":
        return m.booking.date.statusAvailable(n(count));
      case "full":
        return m.booking.date.statusFull;
      case "closed":
        return m.booking.date.statusClosed;
      case "past":
        return m.booking.date.statusPast;
      default:
        return m.common.loading;
    }
  };

  const atMin = compareMonths(month, minMonth) <= 0;
  const atMax = compareMonths(month, maxMonth) >= 0;
  const monthLabel = formatMonthLabel(month, calendar, locale);

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => changeMonth(-1)} disabled={atMin} aria-label={m.booking.date.prev}>
            <ChevronLeft className="rtl-flip" />
          </Button>
          <h3 className="min-w-40 text-center font-sans text-base font-semibold text-foreground" aria-live="polite" id="calendar-month">
            {monthLabel}
          </h3>
          <Button variant="ghost" size="icon-sm" onClick={() => changeMonth(1)} disabled={atMax} aria-label={m.booking.date.next}>
            <ChevronRight className="rtl-flip" />
          </Button>
        </div>
        <CalendarSystemToggle />
      </div>

      <div className="relative">
        {query.isFetching && !query.data ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <Loader2 className="size-6 animate-spin text-primary" aria-label={m.common.loading} />
          </div>
        ) : null}
        <table role="grid" aria-labelledby="calendar-month" className="w-full table-fixed border-separate border-spacing-1">
          <thead>
            <tr>
              {weekdayOrder(weekStart).map((d) => (
                <th key={d} scope="col" className="pb-1 text-center text-xs font-medium text-muted-foreground">
                  <abbr title={formatWeekday(d, locale, "long")} className="no-underline">
                    {formatWeekday(d, locale, locale === "fa" ? "narrow" : "short")}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((date, di) => {
                  if (!date) return <td key={`e-${di}`} aria-hidden="true" />;
                  const { status, count } = statusOf(date);
                  const isSelected = date === selected;
                  const isToday = date === today;
                  const selectable = status === "available";
                  const limited = selectable && count <= LIMITED_THRESHOLD;
                  return (
                    <td key={date} role="gridcell" aria-selected={isSelected} className="p-0">
                      <button
                        ref={(el) => {
                          if (el) cells.current.set(date, el);
                          else cells.current.delete(date);
                        }}
                        type="button"
                        tabIndex={date === tabTarget ? 0 : -1}
                        aria-disabled={!selectable}
                        aria-label={m.booking.date.dayLabel(formatCalendarDate(date, locale, calendar), statusLabel(status, count))}
                        aria-current={isToday ? "date" : undefined}
                        data-status={status}
                        data-date={date}
                        onClick={() => selectable && onSelect(date)}
                        onKeyDown={(e) => onKeyDown(e, date)}
                        onFocus={() => setFocused(date)}
                        className={cn(
                          "relative flex aspect-square w-full min-h-11 flex-col items-center justify-center rounded-xl text-sm tabular-nums transition-[background-color,color,transform] duration-150",
                          selectable && "cursor-pointer bg-brand-soft/60 font-semibold text-foreground hover:bg-brand-soft active:scale-95",
                          status === "full" && "text-muted-foreground line-through decoration-muted-foreground/60",
                          (status === "closed" || status === "past") && "text-muted-foreground/45",
                          status === "loading" && "text-muted-foreground/60",
                          isToday && !isSelected && "ring-1 ring-inset ring-input",
                          isSelected && "animate-pop bg-primary text-primary-foreground hover:bg-primary",
                          !selectable && "cursor-default",
                        )}
                      >
                        {formatDayNumber(date, calendar, locale)}
                        {selectable ? (
                          <span
                            aria-hidden="true"
                            className={cn(
                              "absolute bottom-1.5 size-1 rounded-full",
                              isSelected ? "bg-primary-foreground" : limited ? "bg-warning" : "bg-primary",
                            )}
                          />
                        ) : null}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {query.isError ? (
        <p role="alert" className="mt-3 flex items-center gap-3 text-sm text-destructive">
          {m.booking.date.error}
          <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
            {m.common.retry}
          </Button>
        </p>
      ) : null}

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground" aria-label={m.booking.date.calendar}>
        <li className="flex items-center gap-1.5">
          <span className="inline-flex size-5 items-center justify-center rounded-md bg-brand-soft/60" aria-hidden="true">
            <span className="size-1 rounded-full bg-primary" />
          </span>
          {m.booking.date.legendAvailable}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="inline-flex size-5 items-center justify-center rounded-md bg-brand-soft/60" aria-hidden="true">
            <span className="size-1 rounded-full bg-warning" />
          </span>
          {m.booking.date.legendLimited}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="text-sm line-through" aria-hidden="true">
            {n(12)}
          </span>
          {m.booking.date.legendFull}
        </li>
        <li className="flex items-center gap-1.5">
          <span className="text-sm text-muted-foreground/45" aria-hidden="true">
            {n(12)}
          </span>
          {m.booking.date.legendClosed}
        </li>
      </ul>
    </div>
  );
}
