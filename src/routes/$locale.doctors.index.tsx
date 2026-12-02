import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, SearchX, X } from "lucide-react";
import { z } from "zod";

import { DoctorCard } from "@/components/doctors/DoctorCard";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SPECIALTIES, filterDoctors, getDoctors, getServices } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n/context";
import { staticPageHead } from "@/lib/i18n/head";

const SERVICE_IDS = ["general", "cosmetic", "implants", "orthodontics", "whitening", "root-canal", "pediatric", "emergency"] as const;

const searchSchema = z.object({
  q: z.string().max(60).optional().catch(undefined),
  specialty: z.enum(SPECIALTIES as [string, ...string[]]).optional().catch(undefined),
  service: z.enum(SERVICE_IDS).optional().catch(undefined),
  sort: z.enum(["name", "experience"]).optional().catch(undefined),
});

export const Route = createFileRoute("/$locale/doctors/")({
  validateSearch: (search) => searchSchema.parse(search),
  head: ({ params }) => staticPageHead(params.locale, "doctors"),
  component: DoctorsPage,
});

export const selectClass =
  "h-11 w-full appearance-none rounded-xl border border-input bg-card bg-[length:1rem] bg-no-repeat px-3 pe-9 text-sm text-foreground transition-colors hover:border-primary/60 focus-visible:border-primary [background-image:var(--select-chevron)] [background-position:right_0.75rem_center] rtl:[background-position:left_0.75rem_center]";

function DoctorsPage() {
  const { locale, m, n } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  const update = (patch: Partial<z.infer<typeof searchSchema>>) => {
    void navigate({
      search: (prev) => {
        const next = { ...prev, ...patch };
        (Object.keys(next) as (keyof typeof next)[]).forEach((k) => {
          if (!next[k]) delete next[k];
        });
        return next;
      },
      replace: true,
      resetScroll: false,
    });
  };

  const results = filterDoctors(
    getDoctors(),
    {
      q: search.q ?? "",
      specialty: (search.specialty ?? "") as never,
      service: search.service ?? "",
      sort: search.sort ?? "name",
    },
    locale,
  );
  const hasFilters = Boolean(search.q || search.specialty || search.service);

  return (
    <>
      <PageHeader eyebrow={m.nav.doctors} title={m.doctors.title} lead={m.doctors.lead} />
      <div className="container-page">
        <form
          role="search"
          aria-label={m.doctors.filtersLabel}
          onSubmit={(e) => e.preventDefault()}
          className="surface grid gap-4 p-4 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:p-5"
        >
          <div>
            <Label htmlFor="doctor-search" className="mb-1.5 block text-sm">
              {m.doctors.search}
            </Label>
            <div className="relative">
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="doctor-search"
                type="search"
                value={search.q ?? ""}
                placeholder={m.doctors.searchPlaceholder}
                onChange={(e) => update({ q: e.target.value || undefined })}
                className="h-11 rounded-xl ps-9"
                autoComplete="off"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="doctor-specialty" className="mb-1.5 block text-sm">
              {m.doctors.specialty}
            </Label>
            <select
              id="doctor-specialty"
              className={selectClass}
              value={search.specialty ?? ""}
              onChange={(e) => update({ specialty: e.target.value || undefined })}
            >
              <option value="">{m.doctors.allSpecialties}</option>
              {SPECIALTIES.map((s) => (
                <option key={s} value={s}>
                  {m.specialties[s]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="doctor-service" className="mb-1.5 block text-sm">
              {m.doctors.service}
            </Label>
            <select
              id="doctor-service"
              className={selectClass}
              value={search.service ?? ""}
              onChange={(e) => update({ service: (e.target.value || undefined) as typeof search.service })}
            >
              <option value="">{m.doctors.allServices}</option>
              {getServices().map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name[locale]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="doctor-sort" className="mb-1.5 block text-sm">
              {m.doctors.sort}
            </Label>
            <select
              id="doctor-sort"
              className={selectClass}
              value={search.sort ?? "name"}
              onChange={(e) => update({ sort: e.target.value === "experience" ? "experience" : undefined })}
            >
              <option value="name">{m.doctors.sortName}</option>
              <option value="experience">{m.doctors.sortExperience}</option>
            </select>
          </div>
        </form>

        <div className="mt-6 flex min-h-11 items-center justify-between gap-4">
          <p role="status" aria-live="polite" className="text-sm font-medium text-foreground" data-testid="doctor-count">
            {m.doctors.results(results.length, n(results.length))}
          </p>
          {hasFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => update({ q: undefined, specialty: undefined, service: undefined })}
            >
              <X />
              {m.doctors.clear}
            </Button>
          ) : null}
        </div>

        {results.length > 0 ? (
          <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((d) => (
              <li key={d.id}>
                <DoctorCard doctor={d} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 flex flex-col items-center rounded-3xl border border-dashed border-input px-6 py-16 text-center">
            <SearchX className="size-10 text-muted-foreground" aria-hidden="true" />
            <h2 className="mt-4 font-sans text-lg font-semibold text-foreground">{m.doctors.emptyTitle}</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">{m.doctors.emptyBody}</p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => update({ q: undefined, specialty: undefined, service: undefined })}
            >
              {m.doctors.clear}
            </Button>
          </div>
        )}
      </div>
    </>
  );
}
