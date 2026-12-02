import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { CalendarCheck, ChevronRight, Clock, Info, Repeat, Tag } from "lucide-react";

import { DoctorCard } from "@/components/doctors/DoctorCard";
import { ServiceCard } from "@/components/services/ServiceCard";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { getDoctorsForService, getServiceById, getServices } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n/context";
import { formatCurrency } from "@/lib/i18n/format";
import { pageMeta, toLocale } from "@/lib/i18n/head";

export const Route = createFileRoute("/$locale/services/$slug")({
  loader: ({ params }) => {
    const service = getServiceById(params.slug);
    if (!service) throw notFound();
    return { serviceId: service.id };
  },
  head: ({ params, loaderData }) => {
    const locale = toLocale(params.locale);
    const service = loaderData ? getServiceById(loaderData.serviceId) : undefined;
    if (!service) return { meta: [{ title: "DENTORA" }, { name: "robots", content: "noindex" }] };
    return {
      meta: pageMeta(locale, `${service.name[locale]} | DENTORA`, service.summary[locale]),
    };
  },
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const { serviceId } = Route.useLoaderData();
  const { locale, m, n } = useI18n();
  const service = getServiceById(serviceId)!;
  const doctors = getDoctorsForService(service.id);
  const others = getServices().filter((s) => s.id !== service.id).slice(0, 4);

  return (
    <article>
      <div className="container-page pt-8">
        <nav aria-label={m.common.breadcrumb}>
          <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <li>
              <Link to="/$locale" params={{ locale }} className="hover:text-primary">
                {m.common.home}
              </Link>
            </li>
            <ChevronRight className="rtl-flip size-3.5" aria-hidden="true" />
            <li>
              <Link to="/$locale/services" params={{ locale }} className="hover:text-primary">
                {m.nav.services}
              </Link>
            </li>
            <ChevronRight className="rtl-flip size-3.5" aria-hidden="true" />
            <li aria-current="page" className="text-foreground">
              {service.name[locale]}
            </li>
          </ol>
        </nav>
      </div>

      <header className="container-page grid gap-10 pt-8 pb-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <h1 className="text-4xl leading-tight text-foreground md:text-5xl">{service.name[locale]}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {service.description[locale]}
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link to="/$locale/booking" params={{ locale }} search={{ service: service.id }}>
              <CalendarCheck />
              {m.services.bookThis}
            </Link>
          </Button>
        </div>
        <img
          src={service.image}
          alt=""
          width={1024}
          height={768}
          className="aspect-[4/3] w-full rounded-3xl bg-muted object-cover shadow-lift"
        />
      </header>

      <div className="container-page grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-14">
          <section aria-labelledby="process-title">
            <h2 id="process-title" className="text-2xl text-foreground md:text-3xl">
              {m.services.process}
            </h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2">
              {service.steps[locale].map((step, i) => (
                <li key={step.title} className="rounded-2xl border border-border p-5">
                  <span className="text-sm font-semibold text-primary">{n(i + 1)}</span>
                  <h3 className="mt-2 font-sans text-base font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="faq-title">
            <h2 id="faq-title" className="text-2xl text-foreground md:text-3xl">
              {m.services.faq}
            </h2>
            <Accordion type="single" collapsible className="mt-4">
              {service.faqs[locale].map((f, i) => (
                <AccordionItem key={f.q} value={`faq-${i}`}>
                  <AccordionTrigger className="text-base">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <p className="mt-6 flex items-start gap-2 text-sm text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {m.services.notAdvice}
            </p>
          </section>

          <section aria-labelledby="related-title">
            <h2 id="related-title" className="text-2xl text-foreground md:text-3xl">
              {m.services.relatedDoctors}
            </h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {doctors.map((d) => (
                <li key={d.id}>
                  <DoctorCard doctor={d} compact />
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-labelledby="session-title">
          <div className="surface p-6">
            <h2 id="session-title" className="font-sans text-base font-semibold text-foreground">
              {m.services.sessionInfo}
            </h2>
            <dl className="mt-4 divide-y divide-border text-sm">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="size-4" aria-hidden="true" /> {m.services.duration}
                </dt>
                <dd className="font-semibold text-foreground">{m.common.minutes(n(service.durationMinutes))}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Tag className="size-4" aria-hidden="true" /> {m.services.price}
                </dt>
                <dd className="text-end font-semibold text-foreground">
                  {m.common.priceRange(
                    formatCurrency(service.samplePrice.min, service.samplePrice.currency, locale),
                    formatCurrency(service.samplePrice.max, service.samplePrice.currency, locale),
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Repeat className="size-4" aria-hidden="true" /> {m.services.visits}
                </dt>
                <dd className="text-end font-semibold text-foreground">{service.visits[locale]}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">{m.services.priceDisclaimer}</p>
            <Button asChild className="mt-5 w-full">
              <Link to="/$locale/booking" params={{ locale }} search={{ service: service.id }}>
                <CalendarCheck />
                {m.services.bookThis}
              </Link>
            </Button>
          </div>
        </aside>
      </div>

      <section className="container-page mt-20" aria-labelledby="others-title">
        <h2 id="others-title" className="mb-6 text-2xl text-foreground">
          {m.services.otherServices}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((s) => (
            <li key={s.id}>
              <ServiceCard service={s} />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
