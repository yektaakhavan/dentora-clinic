import { DOCTORS } from "@/data/doctors";
import { SERVICES } from "@/data/services";
import type { Doctor, Locale, Localized, Service, ServiceId, SpecialtyId } from "@/data/types";
import type { DaySchedule } from "@/lib/booking/slots";
import { weekdayOf, type IsoDate } from "@/lib/booking/time";

/**
 * Catalog repository. Pages and the booking engine read doctors/services only
 * through these functions, so the source (static modules today, a database
 * table later) can change without touching UI code.
 */

export const loc = (value: Localized, locale: Locale): string => value[locale];

export function getServices(): Service[] {
  return SERVICES;
}

export function getServiceById(id: string): Service | undefined {
  return SERVICES.find((s) => s.id === id);
}

export function getDoctors(): Doctor[] {
  return DOCTORS;
}

export function getDoctorById(id: string): Doctor | undefined {
  return DOCTORS.find((d) => d.id === id);
}

export function doctorOffersService(doctor: Doctor, serviceId: string): boolean {
  return doctor.serviceIds.includes(serviceId as ServiceId);
}

export function getDoctorsForService(serviceId: string, doctors: Doctor[] = DOCTORS): Doctor[] {
  return doctors.filter((d) => doctorOffersService(d, serviceId));
}

export function getServicesForDoctor(doctor: Doctor): Service[] {
  return SERVICES.filter((s) => doctor.serviceIds.includes(s.id));
}

export function getScheduleForDate(doctor: Doctor, date: IsoDate): DaySchedule | null {
  const weekday = weekdayOf(date) as keyof Doctor["schedule"]["days"];
  return doctor.schedule.days[weekday] ?? null;
}

export function workingWeekdays(doctor: Doctor): number[] {
  return Object.keys(doctor.schedule.days).map(Number);
}

export const SPECIALTIES: SpecialtyId[] = [
  "general",
  "cosmetic",
  "implantology",
  "orthodontics",
  "endodontics",
  "pediatric",
];

export type DoctorSort = "name" | "experience";

export interface DoctorFilters {
  q?: string;
  specialty?: SpecialtyId | "";
  service?: ServiceId | "";
  sort?: DoctorSort;
}

function normalizeSearch(value: string): string {
  return value
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u200c]/g, "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/^dr\.?\s*|^دکتر\s*/u, "")
    .trim();
}

/** Applies search, specialty, service filters and sorting. Pure and locale-aware. */
export function filterDoctors(doctors: Doctor[], filters: DoctorFilters, locale: Locale): Doctor[] {
  const q = normalizeSearch(filters.q ?? "");
  const result = doctors.filter((d) => {
    if (filters.specialty && d.specialty !== filters.specialty) return false;
    if (filters.service && !doctorOffersService(d, filters.service)) return false;
    if (q) {
      const haystack = [d.name.en, d.name.fa].map(normalizeSearch);
      if (!haystack.some((h) => h.includes(q))) return false;
    }
    return true;
  });

  const collator = new Intl.Collator(locale === "fa" ? "fa" : "en");
  const byName = (a: Doctor, b: Doctor) =>
    collator.compare(normalizeSearch(a.name[locale]), normalizeSearch(b.name[locale]));

  if (filters.sort === "experience") {
    return result.sort((a, b) => b.yearsExperience - a.yearsExperience || byName(a, b));
  }
  return result.sort(byName);
}

/** Services offered by at least one doctor, optionally filtered by a text query. */
export function filterServices(services: Service[], query: string, locale: Locale): Service[] {
  const q = normalizeSearch(query);
  if (!q) return services;
  return services.filter((s) =>
    [s.name[locale], s.summary[locale]].some((t) => normalizeSearch(t).includes(q)),
  );
}
