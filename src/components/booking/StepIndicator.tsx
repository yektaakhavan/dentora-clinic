import { Check } from "lucide-react";

import { STEPS } from "@/features/booking/wizard";
import { useI18n } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

export function StepIndicator({
  current,
  maxReachable,
  onGoTo,
}: {
  current: number;
  maxReachable: number;
  onGoTo: (step: number) => void;
}) {
  const { m, n } = useI18n();
  return (
    <nav aria-label={m.booking.progress}>
      <p className="mb-3 text-sm font-medium text-muted-foreground sm:hidden">
        {m.booking.stepOf(n(current + 1), n(STEPS.length))} · {m.booking.steps[STEPS[current] ?? "service"]}
      </p>
      <div className="h-1 overflow-hidden rounded-full bg-muted sm:hidden" aria-hidden="true">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${((current + 1) / STEPS.length) * 100}%` }}
        />
      </div>
      <ol className="hidden gap-2 sm:grid sm:grid-cols-6">
        {STEPS.map((id, i) => {
          const done = i < current && i <= maxReachable;
          const active = i === current;
          const reachable = i <= maxReachable;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onGoTo(i)}
                disabled={!reachable}
                aria-current={active ? "step" : undefined}
                className={cn(
                  "group flex w-full flex-col gap-2 rounded-lg pt-0 text-start text-xs font-medium transition-colors",
                  reachable ? "cursor-pointer" : "cursor-not-allowed",
                )}
              >
                <span
                  className={cn(
                    "h-1 w-full rounded-full transition-colors",
                    active || done ? "bg-primary" : reachable ? "bg-primary/35" : "bg-muted",
                  )}
                  aria-hidden="true"
                />
                <span
                  className={cn(
                    "flex items-center gap-1.5",
                    active ? "text-foreground" : reachable ? "text-muted-foreground group-hover:text-foreground" : "text-muted-foreground/60",
                  )}
                >
                  {done ? <Check className="size-3.5 text-primary" aria-hidden="true" /> : <span className="tabular-nums">{n(i + 1)}</span>}
                  {m.booking.steps[id]}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
