import { Loader2, Moon, Sun, Sunrise } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDaySlots } from "@/features/booking/hooks";
import { CLINIC_CONFIG } from "@/lib/booking/config";
import type { MergedSlot } from "@/lib/booking/slots";
import { parseHm, type IsoDate } from "@/lib/booking/time";
import { useI18n } from "@/lib/i18n/context";
import { formatTime, formatTimeZoneName } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

type Period = "morning" | "afternoon" | "evening";

function periodOf(time: string): Period {
  const minutes = parseHm(time);
  if (minutes < 12 * 60) return "morning";
  if (minutes < 17 * 60) return "afternoon";
  return "evening";
}

export function SlotPicker({
  serviceId,
  doctorId,
  date,
  selected,
  onSelect,
}: {
  serviceId: string;
  doctorId: string | null;
  date: IsoDate;
  selected: string | null;
  onSelect: (slot: MergedSlot) => void;
}) {
  const { locale, m } = useI18n();
  const query = useDaySlots({ serviceId, doctorId, date });
  const tz = CLINIC_CONFIG.timeZone;

  if (query.isPending) {
    return (
      <div className="flex min-h-40 items-center justify-center" role="status">
        <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
        <span className="sr-only">{m.common.loading}</span>
      </div>
    );
  }
  if (query.isError) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-destructive">
        {m.booking.time.error}
        <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
          {m.common.retry}
        </Button>
      </div>
    );
  }

  // Past start times are never offered; booked ones stay visible but disabled.
  const slots = query.data.slots.filter((s) => s.status !== "past");
  const hasOpen = slots.some((s) => s.status === "available");
  const groups: { id: Period; label: string; icon: typeof Sun }[] = [
    { id: "morning", label: m.booking.time.morning, icon: Sunrise },
    { id: "afternoon", label: m.booking.time.afternoon, icon: Sun },
    { id: "evening", label: m.booking.time.evening, icon: Moon },
  ];

  return (
    <div>
      {!hasOpen ? (
        <p role="status" className="rounded-2xl border border-dashed border-input p-6 text-center text-sm text-muted-foreground">
          {m.booking.time.none}
        </p>
      ) : null}
      <div className="space-y-6">
        {groups.map(({ id, label, icon: Icon }) => {
          const items = slots.filter((s) => periodOf(s.time) === id);
          if (items.length === 0) return null;
          return (
            <fieldset key={id}>
              <legend className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                {label}
              </legend>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                {items.map((slot) => {
                  const booked = slot.status === "booked";
                  const isSelected = slot.startAt === selected;
                  const timeLabel = formatTime(slot.startAt, locale, tz);
                  return (
                    <button
                      key={slot.startAt}
                      type="button"
                      disabled={booked}
                      aria-pressed={isSelected}
                      data-testid="time-slot"
                      data-start={slot.startAt}
                      onClick={() => onSelect(slot)}
                      className={cn(
                        "min-h-11 rounded-xl border px-2 text-sm font-semibold tabular-nums transition-[background-color,border-color,color,transform] duration-150",
                        !booked && "cursor-pointer border-input bg-card text-foreground hover:border-primary hover:text-primary active:scale-95",
                        booked && "cursor-not-allowed border-dashed border-border bg-transparent text-muted-foreground/70 line-through",
                        isSelected && "animate-pop border-primary bg-primary text-primary-foreground hover:text-primary-foreground",
                      )}
                    >
                      {timeLabel}
                      {booked ? <span className="sr-only"> — {m.booking.time.booked}</span> : null}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        {m.common.clinicTime} (<span dir="ltr">{formatTimeZoneName(tz, locale)}</span>)
      </p>
    </div>
  );
}
