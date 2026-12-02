import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck, Clock, Tag, Users } from "lucide-react";

import { ServiceIcon } from "@/components/services/ServiceIcon";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { getDoctorsForService, getServices } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n/context";
import { formatCurrency } from "@/lib/i18n/format";
import { staticPageHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/$locale/services/")({
  head: ({ params }) => staticPageHead(params.locale, "services"),
  component: ServicesPage,
});

function ServicesPage() {
  const { locale, m, n } = useI18n();
  const services = getServices();

  return (
    <>
      <PageHeader eyebrow={m.nav.services} title={m.services.title} lead={m.services.lead}>
        <p className="mt-4 text-xs text-muted-foreground">{m.services.priceDisclaimer}</p>
      </PageHeader>
      <ul className="container-page space-y-6">
        {services.map((s, i) => {
          const doctors = getDoctorsForService(s.id);
          return (
            <li key={s.id}>
              <article
                className="surface grid overflow-hidden md:grid-cols-[minmax(0,22rem)_1fr]"
                aria-labelledby={`svc-${s.id}`}
              >
                <div className="relative aspect-[16/10] bg-muted md:aspect-auto">
                  <img
                    src={s.image}
                    alt=""
                    width={1024}
                    height={768}
                    loading={i < 2 ? "eager" : "lazy"}
                    className="absolute inset-0 size-full object-cover"
                  />
                </div>
                <div className="flex flex-col p-6 md:p-8">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground">
                      <ServiceIcon name={s.icon} className="size-5" />
                    </span>
                    <h2 id={`svc-${s.id}`} className="text-2xl text-foreground">
                      {s.name[locale]}
                    </h2>
                  </div>
                  <p className="mt-3 max-w-2xl text-muted-foreground">{s.description[locale]}</p>
                  <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock className="size-4" aria-hidden="true" /> {m.services.duration}
                      </dt>
                      <dd className="mt-1 font-semibold text-foreground">{m.common.minutes(n(s.durationMinutes))}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <Tag className="size-4" aria-hidden="true" /> {m.services.price}
                      </dt>
                      <dd className="mt-1 font-semibold text-foreground">
                        {m.common.priceRange(
                          formatCurrency(s.samplePrice.min, s.samplePrice.currency, locale),
                          formatCurrency(s.samplePrice.max, s.samplePrice.currency, locale),
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1.5 text-muted-foreground">
                        <Users className="size-4" aria-hidden="true" /> {m.services.dentists}
                      </dt>
                      <dd className="mt-1 flex items-center gap-2">
                        <span className="flex -space-x-2 rtl:space-x-reverse">
                          {doctors.slice(0, 4).map((d) => (
                            <img
                              key={d.id}
                              src={d.image}
                              alt={d.name[locale]}
                              title={d.name[locale]}
                              width={32}
                              height={32}
                              loading="lazy"
                              className="size-8 rounded-full border-2 border-card object-cover"
                            />
                          ))}
                        </span>
                        <span className="font-semibold text-foreground">{n(doctors.length)}</span>
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex flex-wrap gap-2 pt-6">
                    <Button asChild>
                      <Link to="/$locale/booking" params={{ locale }} search={{ service: s.id }}>
                        <CalendarCheck />
                        {m.services.bookThis}
                        <span className="sr-only">: {s.name[locale]}</span>
                      </Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link to="/$locale/services/$slug" params={{ locale, slug: s.slug }}>
                        {m.common.learnMore}
                        <span className="sr-only">: {s.name[locale]}</span>
                        <ArrowRight className="rtl-flip" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </>
  );
}
