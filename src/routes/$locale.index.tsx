import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  CalendarRange,
  Languages,
  MessageCircle,
  MoonStar,
  Quote,
  Sparkle,
} from "lucide-react";

import heroImg from "@/assets/hero-clinic.jpg";
import { DoctorCard } from "@/components/doctors/DoctorCard";
import { ServiceCard } from "@/components/services/ServiceCard";
import { ContactList, OpeningHours } from "@/components/shared/ContactDetails";
import { SampleTag, SectionHeading } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { getDoctors, getServices } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n/context";
import { staticPageHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/$locale/")({
  head: ({ params }) => staticPageHead(params.locale, "home"),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <ServicesSection />
      <DoctorsSection />
      <StepsSection />
      <BenefitsSection />
      <TestimonialsSection />
      <ContactSection />
    </>
  );
}

function Hero() {
  const { locale, m, n } = useI18n();
  const facts = [
    m.home.hero.factServices(n(getServices().length)),
    m.home.hero.factDoctors(n(getDoctors().length)),
    m.home.hero.factDays,
  ];
  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-title">
      <div className="container-page grid items-center gap-12 pt-10 pb-16 md:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pb-24">
        <div className="animate-rise">
          <p className="eyebrow mb-5 inline-flex items-center gap-2">
            <Sparkle className="size-3.5" aria-hidden="true" />
            {m.home.hero.eyebrow}
          </p>
          <h1
            id="hero-title"
            className="text-[2.6rem] leading-[1.04] text-foreground sm:text-5xl lg:text-[4.25rem] rtl:leading-[1.25]"
          >
            {m.home.hero.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">{m.home.hero.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/$locale/booking" params={{ locale }}>
                <CalendarCheck />
                {m.common.bookAppointment}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/$locale/doctors" params={{ locale }}>
                {m.common.viewDoctors}
                <ArrowRight className="rtl-flip" />
              </Link>
            </Button>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-sm text-muted-foreground">
            {facts.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-highlight" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative animate-rise [animation-delay:120ms]">
          <div className="relative overflow-hidden rounded-[2rem] bg-muted shadow-lift">
            <img
              src={heroImg}
              alt=""
              width={1280}
              height={1536}
              fetchPriority="high"
              className="aspect-[5/6] w-full object-cover lg:aspect-[4/5]"
            />
          </div>
          <div className="surface absolute -bottom-6 start-4 flex max-w-[16rem] items-start gap-3 p-4 sm:start-[-1.5rem]">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground">
              <CalendarRange className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">{m.home.hero.nextStep}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{m.home.hero.nextStepBody}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ServicesSection() {
  const { locale, m } = useI18n();
  return (
    <section className="container-page py-16 md:py-20" aria-labelledby="services-title">
      <SectionHeading
        id="services-title"
        eyebrow={m.home.services.eyebrow}
        title={m.home.services.title}
        lead={m.home.services.lead}
        action={
          <Button asChild variant="ghost">
            <Link to="/$locale/services" params={{ locale }}>
              {m.common.viewAll}
              <ArrowRight className="rtl-flip" />
            </Link>
          </Button>
        }
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {getServices().map((s) => (
          <li key={s.id}>
            <ServiceCard service={s} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function DoctorsSection() {
  const { locale, m } = useI18n();
  return (
    <section className="bg-card py-16 md:py-24" aria-labelledby="doctors-title">
      <div className="container-page">
        <SectionHeading
          id="doctors-title"
          eyebrow={m.home.doctors.eyebrow}
          title={m.home.doctors.title}
          lead={m.home.doctors.lead}
          action={
            <Button asChild variant="ghost">
              <Link to="/$locale/doctors" params={{ locale }}>
                {m.common.viewAll}
                <ArrowRight className="rtl-flip" />
              </Link>
            </Button>
          }
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {getDoctors()
            .slice(0, 3)
            .map((d) => (
              <li key={d.id}>
                <DoctorCard doctor={d} />
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}

function StepsSection() {
  const { locale, m, n } = useI18n();
  return (
    <section className="container-page py-16 md:py-24" aria-labelledby="steps-title">
      <SectionHeading id="steps-title" eyebrow={m.home.steps.eyebrow} title={m.home.steps.title} />
      <ol className="grid gap-4 md:grid-cols-5">
        {m.home.steps.items.map((step, i) => (
          <li key={step.title} className="relative rounded-2xl border border-border p-5">
            <span className="font-display text-3xl text-primary">{n(i + 1)}</span>
            <h3 className="mt-3 font-sans text-base font-semibold text-foreground">{step.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
      <div className="mt-8">
        <Button asChild size="lg">
          <Link to="/$locale/booking" params={{ locale }}>
            <CalendarCheck />
            {m.common.bookAppointment}
          </Link>
        </Button>
      </div>
    </section>
  );
}

function BenefitsSection() {
  const { m } = useI18n();
  const icons = [MessageCircle, CalendarRange, MoonStar, Languages];
  return (
    <section className="bg-card py-16 md:py-24" aria-labelledby="benefits-title">
      <div className="container-page">
        <SectionHeading id="benefits-title" eyebrow={m.home.benefits.eyebrow} title={m.home.benefits.title} />
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {m.home.benefits.items.map((b, i) => {
            const Icon = icons[i] ?? Sparkle;
            return (
              <li key={b.title}>
                <Icon className="size-6 text-primary" aria-hidden="true" />
                <h3 className="mt-4 font-sans text-base font-semibold text-foreground">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{b.body}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  const { m } = useI18n();
  return (
    <section className="container-page py-16 md:py-24" aria-labelledby="testimonials-title">
      <SectionHeading
        id="testimonials-title"
        eyebrow={m.home.testimonials.eyebrow}
        title={m.home.testimonials.title}
        action={<SampleTag>{m.demo.sampleTestimonials}</SampleTag>}
      />
      <ul className="grid gap-5 md:grid-cols-3">
        {m.home.testimonials.items.map((t) => (
          <li key={t.name}>
            <figure className="surface flex h-full flex-col p-6">
              <Quote className="rtl-flip size-6 text-highlight" aria-hidden="true" />
              <blockquote className="mt-4 flex-1 font-display text-lg leading-snug text-foreground">
                {t.quote}
              </blockquote>
              <figcaption className="mt-5 text-sm">
                <span className="font-semibold text-foreground">{t.name}</span>
                <span className="text-muted-foreground"> · {t.context}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ContactSection() {
  const { locale, m } = useI18n();
  return (
    <section className="container-page" aria-labelledby="contact-title">
      <div className="surface grid gap-10 p-6 md:p-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow mb-3">{m.home.contact.eyebrow}</p>
          <h2 id="contact-title" className="text-3xl text-foreground">
            {m.home.contact.title}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">{m.home.contact.lead}</p>
          <div className="mt-8">
            <ContactList />
          </div>
          <Button asChild size="lg" className="mt-8">
            <Link to="/$locale/booking" params={{ locale }}>
              <CalendarCheck />
              {m.common.bookAppointment}
            </Link>
          </Button>
        </div>
        <div>
          <h3 className="mb-3 font-sans text-sm font-semibold text-foreground">{m.contact.hours}</h3>
          <OpeningHours />
        </div>
      </div>
    </section>
  );
}
