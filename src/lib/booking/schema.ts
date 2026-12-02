import { z } from "zod";

import { isIsoDate, diffDays } from "./time";

/**
 * Shared validation. Messages are translation keys (see `validation` in the
 * message catalogs), so the same schema serves the form and the server.
 */

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export function normalizeDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (ch) => {
    const p = PERSIAN_DIGITS.indexOf(ch);
    if (p >= 0) return String(p);
    return String(ARABIC_DIGITS.indexOf(ch));
  });
}

/** Keeps a leading "+" and digits only. "۰۹۱۲ ۳۴۵-۶۷۸۹" → "09123456789". */
export function normalizePhone(raw: string): string {
  const ascii = normalizeDigits(raw).trim();
  const plus = ascii.startsWith("+") ? "+" : "";
  return plus + ascii.replace(/\D/g, "");
}

export function isValidPhone(raw: string): boolean {
  const normalized = normalizePhone(raw);
  if (/[^\d\s()+\-.]/.test(normalizeDigits(raw).trim())) return false;
  return /^\+?\d{8,15}$/.test(normalized);
}

export const REFERENCE_RE = /^DNT-[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/;

export const referenceSchema = z
  .string()
  .trim()
  .transform((v) => normalizeDigits(v).toUpperCase())
  .refine((v) => REFERENCE_RE.test(v), "referenceInvalid");

export const patientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "nameRequired")
    .min(2, "nameTooShort")
    .max(80, "nameTooLong")
    .regex(/^[\p{L}\p{M}\s.'\u200c-]+$/u, "nameInvalid"),
  phone: z.string().trim().min(1, "phoneRequired").max(24, "phoneInvalid").refine(isValidPhone, "phoneInvalid"),
  email: z
    .string()
    .trim()
    .max(254, "emailInvalid")
    .refine((v) => v === "" || z.string().email().safeParse(v).success, "emailInvalid"),
  notes: z.string().trim().max(500, "notesTooLong"),
});

export type PatientInput = z.input<typeof patientSchema>;
export type PatientValues = z.output<typeof patientSchema>;

export type ValidationKey =
  | "nameRequired"
  | "nameTooShort"
  | "nameTooLong"
  | "nameInvalid"
  | "phoneRequired"
  | "phoneInvalid"
  | "emailInvalid"
  | "notesTooLong"
  | "referenceInvalid";

const isoDate = z.string().refine(isIsoDate, "invalidDate");
const id = z.string().min(1).max(60).regex(/^[a-z0-9-]+$/);

export const availabilityRangeSchema = z
  .object({
    serviceId: id,
    doctorId: id.nullable(),
    from: isoDate,
    to: isoDate,
  })
  .refine((v) => diffDays(v.from, v.to) >= 0 && diffDays(v.from, v.to) <= 45, "invalidRange");

export const daySlotsSchema = z.object({
  serviceId: id,
  doctorId: id.nullable(),
  date: isoDate,
});

export const createAppointmentSchema = z.object({
  serviceId: id,
  doctorId: id.nullable(),
  startAt: z.string().datetime({ offset: true }),
  locale: z.enum(["en", "fa"]),
  patient: patientSchema,
});

export const credentialSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("token"), reference: referenceSchema, token: z.string().min(20).max(120) }),
  z.object({
    kind: z.literal("phone"),
    reference: referenceSchema,
    phone: z.string().trim().min(1).max(24).refine(isValidPhone),
  }),
]);

export const rescheduleSchema = z.object({
  credential: credentialSchema,
  startAt: z.string().datetime({ offset: true }),
});

export type AvailabilityRangeInput = z.input<typeof availabilityRangeSchema>;
export type DaySlotsInput = z.input<typeof daySlotsSchema>;
export type CreateAppointmentInput = z.input<typeof createAppointmentSchema>;
export type Credential = z.input<typeof credentialSchema>;
export type RescheduleInput = z.input<typeof rescheduleSchema>;
