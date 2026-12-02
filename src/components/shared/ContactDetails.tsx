import { Clock, Mail, MapPin, Phone } from "lucide-react";

import { CLINIC } from "@/data/clinic";
import { formatWeekday } from "@/lib/booking/calendar";
import { formatClock } from "@/lib/i18n/format";
import { LOCALE_META } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/context";

export function OpeningHours() {
  const { locale, m } = useI18n();
  const start = LOCALE_META[locale].weekStartsOn;
  const order = Array.from({ length: 7 }, (_, i) => (start + i) % 7);
  const hoursFor = (day: number) => CLINIC.hours.find((h) => (h.days as number[]).includes(day));

  return (
    <table className="w-full text-sm">
      <caption className="sr-only">{m.contact.hours}</caption>
      <tbody className="divide-y divide-border">
        {order.map((day) => {
          const h = hoursFor(day);
          return (
            <tr key={day}>
              <th scope="row" className="py-2.5 text-start font-medium text-foreground">
                {formatWeekday(day, locale, "long")}
              </th>
              <td className="py-2.5 text-end tabular-nums text-muted-foreground">
                {h ? (
                  <span dir="ltr" className="inline-block">
                    {formatClock(h.open, locale)} – {formatClock(h.close, locale)}
                  </span>
                ) : (
                  m.contact.closed
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function ContactList() {
  const { locale, m } = useI18n();
  const items = [
    { icon: MapPin, label: m.contact.address, value: CLINIC.address[locale] },
    { icon: Phone, label: m.contact.phone, value: <span dir="ltr">{CLINIC.phoneDisplay}</span> },
    { icon: Mail, label: m.contact.email, value: <span dir="ltr">{CLINIC.email}</span> },
  ];
  return (
    <dl className="space-y-5">
      {items.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex gap-4">
          <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground">
            <Icon className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground rtl:normal-case rtl:tracking-normal">
              {label}
            </dt>
            <dd className="mt-1 text-foreground">{value}</dd>
          </div>
        </div>
      ))}
      <div className="flex gap-4">
        <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground">
          <Clock className="size-4.5" aria-hidden="true" />
        </span>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground rtl:normal-case rtl:tracking-normal">
            {m.contact.directions}
          </dt>
          <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{CLINIC.directions[locale]}</dd>
        </div>
      </div>
    </dl>
  );
}
