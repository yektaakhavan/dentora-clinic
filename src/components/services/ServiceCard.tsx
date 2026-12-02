import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock } from "lucide-react";

import type { Service } from "@/data/types";
import { useI18n } from "@/lib/i18n/context";

import { ServiceIcon } from "./ServiceIcon";

export function ServiceCard({ service }: { service: Service }) {
  const { locale, m, n } = useI18n();
  return (
    <Link
      to="/$locale/services/$slug"
      params={{ locale, slug: service.slug }}
      className="group surface flex h-full flex-col p-6 transition-[box-shadow,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift"
    >
      <span className="mb-5 inline-flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground">
        <ServiceIcon name={service.icon} className="size-5" />
      </span>
      <h3 className="font-sans text-lg font-semibold text-foreground">{service.name[locale]}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{service.summary[locale]}</p>
      <div className="mt-5 flex items-center justify-between text-sm">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <Clock className="size-4" aria-hidden="true" />
          {m.common.minutes(n(service.durationMinutes))}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-primary">
          {m.common.learnMore}
          <ArrowRight className="rtl-flip size-4 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
