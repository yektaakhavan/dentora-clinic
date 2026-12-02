import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { CalendarCheck, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatWeekday } from "@/lib/booking/calendar";
import { getDoctorById, getServicesForDoctor } from "@/lib/catalog";
import { LOCALE_META } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/context";
import { formatClock } from "@/lib/i18n/format";
import { pageMeta, toLocale } from "@/lib/i18n/head";

export const Route = createFileRoute("/$locale/doctors/$slug")({
  loader: ({ params }) => {
    const d = getDoctorById(params.slug);
    if (!d) throw notFound();
    return { doctorId: d.id };
  },
  head: ({ params, loaderData }) => {
    const locale = toLocale(params.locale);
    const d = loaderData ? getDoctorById(loaderData.doctorId) : undefined;
    if (!d) return { meta: [{ title: "DENTORA" }, { name: "robots", content: "noindex" }] };
    return { meta: pageMeta(locale, `${d.name[locale]} | DENTORA`, d.summary[locale]) };
  },
  component: DoctorPage,
});

function DoctorPage() {
  const { doctorId } = Route.useLoaderData();
  const { locale, m, n } = useI18n();
  const d = getDoctorById(doctorId)!;
  const start = LOCALE_META[locale].weekStartsOn;
  const days = Array.from({ length: 7 }, (_, i) => (start + i) % 7);

  return (
    <div className="container-page grid gap-10 pt-12 lg:grid-cols-[22rem_1fr]">
      <aside className="space-y-4">
        <img src={d.image} alt={d.name[locale]} width={768} height={960} className="aspect-[4/5] w-full rounded-3xl bg-muted object-cover" />
        <p className="text-xs text-muted-foreground">{m.demo.sampleProfile}</p>
        <Button asChild size="lg" className="w-full">
          <Link to="/$locale/booking" params={{ locale }} search={{ doctor: d.id }}>
            <CalendarCheck />
            {m.doctors.bookWith(d.name[locale])}
          </Link>
        </Button>
      </aside>
      <div className="space-y-10">
        <header>
          <p className="eyebrow">{m.specialties[d.specialty]}</p>
          <h1 className="mt-2 text-4xl text-foreground md:text-5xl">{d.name[locale]}</h1>
          <p className="mt-2 text-muted-foreground">
            {m.common.yearsExperience(n(d.yearsExperience))} · {d.languages.map((l) => m.languages[l]).join(locale === "fa" ? "، " : ", ")}
          </p>
        </header>
        <section>
          <h2 className="text-2xl text-foreground">{m.doctors.about}</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">{d.bio[locale]}</p>
          <h3 className="mt-6 font-sans font-semibold text-foreground">{m.doctors.highlights}</h3>
          <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
            {d.highlights[locale].map((h) => (
              <li key={h} className="flex gap-2"><Check className="mt-0.5 size-4 text-primary" aria-hidden="true" />{h}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl text-foreground">{m.doctors.offers}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {getServicesForDoctor(d).map((s) => (
              <li key={s.id}>
                <Link to="/$locale/booking" params={{ locale }} search={{ doctor: d.id, service: s.id }} className="inline-flex rounded-full border border-input px-4 py-2 text-sm hover:border-primary hover:text-primary">
                  {s.name[locale]}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl text-foreground">{m.doctors.schedule}</h2>
          <table className="mt-4 w-full max-w-md text-sm">
            <tbody className="divide-y divide-border">
              {days.map((day) => {
                const s = d.schedule.days[day as 0];
                return (
                  <tr key={day}>
                    <th scope="row" className="py-2.5 text-start font-medium text-foreground">{formatWeekday(day, locale, "long")}</th>
                    <td className="py-2.5 text-end text-muted-foreground">
                      {s ? (
                        <span dir="ltr">{formatClock(s.start, locale)} – {formatClock(s.end, locale)}</span>
                      ) : m.doctors.closed}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted-foreground">{m.common.clinicTime}</p>
        </section>
      </div>
    </div>
  );
}
