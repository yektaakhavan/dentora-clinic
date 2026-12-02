import { Link } from "@tanstack/react-router";
import { CalendarCheck, Languages } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Doctor } from "@/data/types";
import { formatWeekday } from "@/lib/booking/calendar";
import { getServicesForDoctor, workingWeekdays } from "@/lib/catalog";
import { LOCALE_META } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/context";

export function DoctorCard({ doctor, compact = false }: { doctor: Doctor; compact?: boolean }) {
  const { locale, m, n } = useI18n();
  const name = doctor.name[locale];
  const services = getServicesForDoctor(doctor);
  const weekStart = LOCALE_META[locale].weekStartsOn;
  const days = workingWeekdays(doctor)
    .sort((a, b) => ((a - weekStart + 7) % 7) - ((b - weekStart + 7) % 7))
    .map((d) => formatWeekday(d, locale, "short"));

  return (
    <article
      className="group surface flex h-full flex-col overflow-hidden transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-lift"
      aria-labelledby={`doctor-${doctor.id}`}
      data-testid="doctor-card"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        <img
          src={doctor.image}
          alt={name}
          width={768}
          height={960}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute start-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[0.6875rem] font-medium text-muted-foreground backdrop-blur">
          {m.demo.sampleProfile}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-primary">{m.specialties[doctor.specialty]}</p>
        <h3 id={`doctor-${doctor.id}`} className="mt-1 font-sans text-lg font-semibold text-foreground">
          {name}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">{m.common.yearsExperience(n(doctor.yearsExperience))}</p>
        {!compact ? (
          <>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{doctor.summary[locale]}</p>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex gap-2">
                <dt className="sr-only">{m.doctors.services}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {services.map((s) => (
                    <span key={s.id} className="rounded-full bg-muted px-2.5 py-1 text-xs text-foreground">
                      {s.name[locale]}
                    </span>
                  ))}
                </dd>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <dt>
                  <Languages className="size-4" aria-hidden="true" />
                  <span className="sr-only">{m.doctors.languages}</span>
                </dt>
                <dd>{doctor.languages.map((l) => m.languages[l]).join(locale === "fa" ? "، " : ", ")}</dd>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <dt className="font-medium text-foreground">{m.doctors.worksOn}:</dt>
                <dd>{days.join(locale === "fa" ? "، " : ", ")}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            {doctor.languages.map((l) => m.languages[l]).join(locale === "fa" ? "، " : ", ")}
          </p>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link to="/$locale/doctors/$slug" params={{ locale, slug: doctor.slug }}>
              {m.common.viewProfile}
              <span className="sr-only">: {name}</span>
            </Link>
          </Button>
          <Button asChild size="sm" className="flex-1">
            <Link to="/$locale/booking" params={{ locale }} search={{ doctor: doctor.id }}>
              <CalendarCheck />
              {m.common.book}
              <span className="sr-only">: {name}</span>
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
