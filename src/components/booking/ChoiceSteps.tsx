import { Check, Clock, Shuffle, Tag } from "lucide-react";

import { ServiceIcon } from "@/components/services/ServiceIcon";
import { ANY_DOCTOR } from "@/features/booking/wizard";
import { getDoctorsForService, getServices } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n/context";
import { formatCurrency } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

const choiceClass =
  "group relative flex w-full cursor-pointer items-start gap-4 rounded-2xl border bg-card p-4 text-start transition-[border-color,box-shadow,background-color] duration-200 hover:border-primary/60 hover:shadow-soft aria-pressed:border-primary aria-pressed:bg-brand-soft/40 aria-pressed:shadow-soft";

function SelectedMark({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute end-3 top-3 inline-flex size-6 items-center justify-center rounded-full border transition-colors",
        on ? "border-primary bg-primary text-primary-foreground" : "border-input",
      )}
    >
      {on ? <Check className="size-3.5" /> : null}
    </span>
  );
}

export function ServiceStep({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  const { locale, m, n } = useI18n();
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {getServices().map((s) => {
        const on = s.id === selected;
        return (
          <li key={s.id}>
            <button type="button" aria-pressed={on} onClick={() => onSelect(s.id)} className={choiceClass} data-testid={`service-${s.id}`}>
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground">
                <ServiceIcon name={s.icon} className="size-5" />
              </span>
              <span className="min-w-0 pe-8">
                <span className="block font-semibold text-foreground">{s.name[locale]}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{s.summary[locale]}</span>
                <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {m.common.minutes(n(s.durationMinutes))}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Tag className="size-3.5" aria-hidden="true" />
                    {m.common.samplePrice}:{" "}
                    {m.common.priceRange(
                      formatCurrency(s.samplePrice.min, s.samplePrice.currency, locale),
                      formatCurrency(s.samplePrice.max, s.samplePrice.currency, locale),
                    )}
                  </span>
                </span>
              </span>
              <SelectedMark on={on} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function DoctorStep({
  serviceId,
  selected,
  onSelect,
}: {
  serviceId: string;
  selected: string | null;
  onSelect: (doctor: string) => void;
}) {
  const { locale, m, n } = useI18n();
  const doctors = getDoctorsForService(serviceId);
  const anyOn = selected === ANY_DOCTOR;
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      <li className="md:col-span-2">
        <button type="button" aria-pressed={anyOn} onClick={() => onSelect(ANY_DOCTOR)} className={choiceClass} data-testid="doctor-any">
          <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-soft-foreground">
            <Shuffle className="size-5" aria-hidden="true" />
          </span>
          <span className="pe-8">
            <span className="block font-semibold text-foreground">{m.booking.doctor.any}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{m.booking.doctor.anyBody}</span>
          </span>
          <SelectedMark on={anyOn} />
        </button>
      </li>
      {doctors.map((d) => {
        const on = d.id === selected;
        return (
          <li key={d.id}>
            <button type="button" aria-pressed={on} onClick={() => onSelect(d.id)} className={choiceClass} data-testid={`doctor-${d.id}`}>
              <img
                src={d.image}
                alt=""
                width={56}
                height={56}
                loading="lazy"
                className="size-14 shrink-0 rounded-2xl bg-muted object-cover"
              />
              <span className="min-w-0 pe-8">
                <span className="block font-semibold text-foreground">{d.name[locale]}</span>
                <span className="block text-sm text-primary">{m.specialties[d.specialty]}</span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {m.common.yearsExperience(n(d.yearsExperience))} ·{" "}
                  {d.languages.map((l) => m.languages[l]).join(locale === "fa" ? "، " : ", ")}
                </span>
              </span>
              <SelectedMark on={on} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
