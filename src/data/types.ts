import type { DaySchedule } from "@/lib/booking/slots";

export type Locale = "en" | "fa";
export type Localized = Record<Locale, string>;

export type ServiceId =
  | "general"
  | "cosmetic"
  | "implants"
  | "orthodontics"
  | "whitening"
  | "root-canal"
  | "pediatric"
  | "emergency";

export type ServiceIcon =
  | "stethoscope"
  | "sparkles"
  | "anchor"
  | "align"
  | "sun"
  | "activity"
  | "baby"
  | "siren";

export interface Service {
  id: ServiceId;
  slug: ServiceId;
  icon: ServiceIcon;
  image: string;
  name: Localized;
  summary: Localized;
  description: Localized;
  /** Length of the bookable session in minutes (sample). */
  durationMinutes: number;
  /** Sample price range for the booked session — not a quote. */
  samplePrice: { min: number; max: number; currency: "USD" };
  visits: Localized;
  steps: Record<Locale, { title: string; body: string }[]>;
  faqs: Record<Locale, { q: string; a: string }[]>;
}

export type SpecialtyId =
  | "general"
  | "cosmetic"
  | "implantology"
  | "orthodontics"
  | "endodontics"
  | "pediatric";

export type LanguageId = "en" | "fa" | "fr" | "de" | "it";

/** 0 = Sunday … 6 = Saturday */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface WeeklySchedule {
  /** Minutes kept free after each appointment. */
  bufferMinutes: number;
  days: Partial<Record<Weekday, DaySchedule>>;
}

export interface Doctor {
  id: string;
  slug: string;
  name: Localized;
  specialty: SpecialtyId;
  image: string;
  yearsExperience: number;
  languages: LanguageId[];
  summary: Localized;
  bio: Localized;
  highlights: Record<Locale, string[]>;
  serviceIds: ServiceId[];
  schedule: WeeklySchedule;
}
