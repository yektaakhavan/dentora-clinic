import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Doctor } from "@/data/types";
import {
  getDoctorById,
  getDoctorsForService,
  getServiceById,
  doctorOffersService,
} from "@/lib/catalog";

import { checkRequestedSlot, computeDaySlots, computeRangeSummary, type BusyByDoctor } from "./availability";
import { CLINIC_CONFIG, DEFAULT_SLOT_RULES } from "./config";
import { fail, ok, type ApiResult, type BookingErrorCode } from "./errors";
import {
  generateAccessToken,
  generateReference,
  maskEmail,
  maskPhone,
  sha256Hex,
  timingSafeEqual,
} from "./reference";
import {
  availabilityRangeSchema,
  createAppointmentSchema,
  credentialSchema,
  daySlotsSchema,
  normalizePhone,
  rescheduleSchema,
} from "./schema";
import { checkCancellable, checkReschedulable, type AppointmentStatus } from "./status";
import { addDays, startOfZonedDay, type IsoDate } from "./time";
import type { AppointmentView, BookingReceipt, DaySlots, RangeAvailability } from "./types";

/**
 * Server-only booking logic. All access to the appointments table happens
 * here, with the service-role client, after validation. Browsers have no
 * direct table access (RLS on, no policies).
 */

type Row = {
  id: string;
  reference: string;
  doctor_id: string;
  service_id: string;
  start_at: string;
  end_at: string;
  status: AppointmentStatus;
  patient_name: string;
  patient_phone: string;
  patient_email: string | null;
  access_token_hash: string;
  failed_verifications: number;
  locked_until: string | null;
  reschedule_count: number;
  created_at: string;
};

function log(scope: string, error: unknown) {
  // Server logs only; never returned to the client.
  console.error(`[booking:${scope}]`, error);
}

async function fetchBusy(
  doctorIds: string[],
  from: IsoDate,
  to: IsoDate,
  excludeId?: string,
): Promise<BusyByDoctor | null> {
  const fromUtc = startOfZonedDay(addDays(from, -1), DEFAULT_SLOT_RULES.timeZone).toISOString();
  const toUtc = startOfZonedDay(addDays(to, 2), DEFAULT_SLOT_RULES.timeZone).toISOString();
  const { data, error } = await supabaseAdmin
    .from("appointments")
    .select("id, doctor_id, start_at, blocked_until")
    .in("doctor_id", doctorIds)
    .in("status", ["pending", "confirmed"])
    .lt("start_at", toUtc)
    .gt("blocked_until", fromUtc);
  if (error) {
    log("fetchBusy", error);
    return null;
  }
  const busy: BusyByDoctor = {};
  for (const row of data ?? []) {
    if (excludeId && row.id === excludeId) continue;
    (busy[row.doctor_id] ??= []).push({
      start: new Date(row.start_at).getTime(),
      end: new Date(row.blocked_until).getTime(),
    });
  }
  return busy;
}

function resolveDoctors(
  serviceId: string,
  doctorId: string | null,
): { ok: true; service: NonNullable<ReturnType<typeof getServiceById>>; doctors: Doctor[] } | { ok: false; code: BookingErrorCode } {
  const service = getServiceById(serviceId);
  if (!service) return { ok: false, code: "SERVICE_NOT_FOUND" };
  if (doctorId) {
    const doctor = getDoctorById(doctorId);
    if (!doctor) return { ok: false, code: "DOCTOR_NOT_FOUND" };
    if (!doctorOffersService(doctor, service.id)) return { ok: false, code: "DOCTOR_SERVICE_MISMATCH" };
    return { ok: true, service, doctors: [doctor] };
  }
  return { ok: true, service, doctors: getDoctorsForService(service.id) };
}

export async function getAvailabilityRange(input: unknown): Promise<ApiResult<RangeAvailability>> {
  const parsed = availabilityRangeSchema.safeParse(input);
  if (!parsed.success) return fail("VALIDATION");
  const { serviceId, doctorId, from, to } = parsed.data;
  const resolved = resolveDoctors(serviceId, doctorId);
  if (!resolved.ok) return fail(resolved.code);

  const busy = await fetchBusy(resolved.doctors.map((d) => d.id), from, to);
  if (!busy) return fail("SERVER");
  return ok({
    timeZone: DEFAULT_SLOT_RULES.timeZone,
    days: computeRangeSummary({
      service: resolved.service,
      doctors: resolved.doctors,
      from,
      to,
      busyByDoctor: busy,
      rules: DEFAULT_SLOT_RULES,
      now: new Date(),
    }),
  });
}

export async function getDaySlots(input: unknown): Promise<ApiResult<DaySlots>> {
  const parsed = daySlotsSchema.safeParse(input);
  if (!parsed.success) return fail("VALIDATION");
  const { serviceId, doctorId, date } = parsed.data;
  const resolved = resolveDoctors(serviceId, doctorId);
  if (!resolved.ok) return fail(resolved.code);

  const busy = await fetchBusy(resolved.doctors.map((d) => d.id), date, date);
  if (!busy) return fail("SERVER");
  return ok({
    timeZone: DEFAULT_SLOT_RULES.timeZone,
    date,
    slots: computeDaySlots({
      service: resolved.service,
      doctors: resolved.doctors,
      date,
      busyByDoctor: busy,
      rules: DEFAULT_SLOT_RULES,
      now: new Date(),
    }),
  });
}

function constraintOf(error: { message?: string; details?: string } | null): string {
  return `${error?.message ?? ""} ${error?.details ?? ""}`;
}

export async function createAppointment(input: unknown): Promise<ApiResult<BookingReceipt>> {
  const parsed = createAppointmentSchema.safeParse(input);
  if (!parsed.success) return fail("VALIDATION");
  const { serviceId, doctorId, startAt: startIso, locale, patient } = parsed.data;

  const resolved = resolveDoctors(serviceId, doctorId);
  if (!resolved.ok) return fail(resolved.code);
  const { service, doctors } = resolved;
  if (doctors.length === 0) return fail("DOCTOR_NOT_FOUND");

  const startAt = new Date(startIso);
  const now = new Date();
  const day = startAt.toISOString().slice(0, 10);
  const busy = await fetchBusy(doctors.map((d) => d.id), addDays(day, -1), addDays(day, 1));
  if (!busy) return fail("SERVER");

  const phone = normalizePhone(patient.phone);
  let lastCode: BookingErrorCode | null = null;

  for (const doctor of doctors) {
    const check = checkRequestedSlot({
      service,
      doctor,
      startAt,
      busy: busy[doctor.id] ?? [],
      rules: DEFAULT_SLOT_RULES,
      now,
    });
    if (!check.ok) {
      // Time-based errors are the same for every doctor — stop early.
      if (check.code === "SLOT_PAST" || check.code === "SLOT_OUT_OF_WINDOW") return fail(check.code);
      if (lastCode !== "SLOT_TAKEN") lastCode = check.code;
      continue;
    }

    for (let attempt = 0; attempt < 3; attempt++) {
      const reference = generateReference();
      const accessToken = generateAccessToken();
      const { error } = await supabaseAdmin.from("appointments").insert({
        reference,
        doctor_id: doctor.id,
        service_id: service.id,
        start_at: check.startAt.toISOString(),
        end_at: check.endAt.toISOString(),
        blocked_until: check.blockedUntil.toISOString(),
        status: "confirmed",
        patient_name: patient.name,
        patient_phone: phone,
        patient_email: patient.email || null,
        notes: patient.notes || null,
        locale,
        access_token_hash: await sha256Hex(accessToken),
      });

      if (!error) return ok({ reference, accessToken });

      if (error.code === "23P01") {
        // Exclusion constraint: a concurrent request won this range.
        if (constraintOf(error).includes("patient_no_overlap")) return fail("PATIENT_CONFLICT");
        lastCode = "SLOT_TAKEN";
        break; // try the next doctor (if "any")
      }
      if (error.code === "23505" && constraintOf(error).includes("reference")) continue; // retry new reference
      log("insert", error);
      return fail("SERVER");
    }
  }
  return fail(lastCode ?? "SLOT_TAKEN");
}

function toView(row: Row, now: Date): AppointmentView {
  const startAt = new Date(row.start_at);
  const cutoff = CLINIC_CONFIG.cancellationCutoffHours;
  return {
    reference: row.reference,
    status: row.status,
    serviceId: row.service_id,
    doctorId: row.doctor_id,
    startAt: startAt.toISOString(),
    endAt: new Date(row.end_at).toISOString(),
    patientName: row.patient_name,
    patientPhoneMasked: maskPhone(row.patient_phone),
    patientEmailMasked: row.patient_email ? maskEmail(row.patient_email) : null,
    createdAt: new Date(row.created_at).toISOString(),
    rescheduleCount: row.reschedule_count,
    canCancel: checkCancellable({ status: row.status, startAt, now, cutoffHours: cutoff }).ok,
    canReschedule: checkReschedulable({
      status: row.status,
      startAt,
      now,
      cutoffHours: cutoff,
      rescheduleCount: row.reschedule_count,
      maxReschedules: CLINIC_CONFIG.maxReschedules,
    }).ok,
    changeDeadline: new Date(startAt.getTime() - cutoff * 3_600_000).toISOString(),
  };
}

const ROW_COLUMNS =
  "id, reference, doctor_id, service_id, start_at, end_at, status, patient_name, patient_phone, patient_email, access_token_hash, failed_verifications, locked_until, reschedule_count, created_at";

/**
 * Loads an appointment only when the caller proves access:
 * either the one-time access token issued at booking, or the phone number used.
 * The reference alone is never enough. Repeated phone failures lock the reference.
 */
async function authorize(credentialInput: unknown): Promise<ApiResult<Row>> {
  const parsed = credentialSchema.safeParse(credentialInput);
  if (!parsed.success) return fail("NOT_FOUND");
  const credential = parsed.data;

  const { data, error } = await supabaseAdmin
    .from("appointments")
    .select(ROW_COLUMNS)
    .eq("reference", credential.reference)
    .maybeSingle();
  if (error) {
    log("authorize", error);
    return fail("SERVER");
  }
  if (!data) return fail("NOT_FOUND");
  const row = data as Row;

  if (row.locked_until && new Date(row.locked_until).getTime() > Date.now()) return fail("LOCKED");

  const matches =
    credential.kind === "token"
      ? timingSafeEqual(await sha256Hex(credential.token), row.access_token_hash)
      : timingSafeEqual(normalizePhone(credential.phone), row.patient_phone);

  if (!matches) {
    if (credential.kind === "phone") {
      const attempts = row.failed_verifications + 1;
      const lock = attempts >= CLINIC_CONFIG.maxVerificationAttempts;
      await supabaseAdmin
        .from("appointments")
        .update({
          failed_verifications: lock ? 0 : attempts,
          locked_until: lock ? new Date(Date.now() + CLINIC_CONFIG.lockoutMinutes * 60_000).toISOString() : null,
        })
        .eq("id", row.id);
    }
    return fail("NOT_FOUND");
  }

  if (row.failed_verifications > 0) {
    await supabaseAdmin.from("appointments").update({ failed_verifications: 0 }).eq("id", row.id);
  }
  return ok(row);
}

export async function getAppointment(input: unknown): Promise<ApiResult<AppointmentView>> {
  const auth = await authorize(input);
  if (!auth.ok) return fail(auth.code);
  return ok(toView(auth.data, new Date()));
}

export async function cancelAppointment(input: unknown): Promise<ApiResult<AppointmentView>> {
  const auth = await authorize(input);
  if (!auth.ok) return fail(auth.code);
  const row = auth.data;
  const now = new Date();
  const check = checkCancellable({
    status: row.status,
    startAt: new Date(row.start_at),
    now,
    cutoffHours: CLINIC_CONFIG.cancellationCutoffHours,
  });
  if (!check.ok) return fail(check.code);

  const { data, error } = await supabaseAdmin
    .from("appointments")
    .update({ status: "cancelled" })
    .eq("id", row.id)
    .in("status", ["pending", "confirmed"])
    .select(ROW_COLUMNS)
    .maybeSingle();
  if (error) {
    log("cancel", error);
    return fail("SERVER");
  }
  if (!data) return fail("INVALID_STATUS");
  return ok(toView(data as Row, now));
}

export async function rescheduleAppointment(input: unknown): Promise<ApiResult<AppointmentView>> {
  const parsed = rescheduleSchema.safeParse(input);
  if (!parsed.success) return fail("VALIDATION");
  const auth = await authorize(parsed.data.credential);
  if (!auth.ok) return fail(auth.code);
  const row = auth.data;
  const now = new Date();

  const allowed = checkReschedulable({
    status: row.status,
    startAt: new Date(row.start_at),
    now,
    cutoffHours: CLINIC_CONFIG.cancellationCutoffHours,
    rescheduleCount: row.reschedule_count,
    maxReschedules: CLINIC_CONFIG.maxReschedules,
  });
  if (!allowed.ok) return fail(allowed.code);

  const service = getServiceById(row.service_id);
  const doctor = getDoctorById(row.doctor_id);
  if (!service || !doctor) return fail("SERVER");

  const startAt = new Date(parsed.data.startAt);
  const day = startAt.toISOString().slice(0, 10);
  const busy = await fetchBusy([doctor.id], addDays(day, -1), addDays(day, 1), row.id);
  if (!busy) return fail("SERVER");

  const check = checkRequestedSlot({
    service,
    doctor,
    startAt,
    busy: busy[doctor.id] ?? [],
    rules: DEFAULT_SLOT_RULES,
    now,
  });
  if (!check.ok) return fail(check.code);

  const { data, error } = await supabaseAdmin
    .from("appointments")
    .update({
      start_at: check.startAt.toISOString(),
      end_at: check.endAt.toISOString(),
      blocked_until: check.blockedUntil.toISOString(),
      reschedule_count: row.reschedule_count + 1,
    })
    .eq("id", row.id)
    .in("status", ["pending", "confirmed"])
    .select(ROW_COLUMNS)
    .maybeSingle();
  if (error) {
    if (error.code === "23P01") {
      return fail(constraintOf(error).includes("patient_no_overlap") ? "PATIENT_CONFLICT" : "SLOT_TAKEN");
    }
    log("reschedule", error);
    return fail("SERVER");
  }
  if (!data) return fail("INVALID_STATUS");
  return ok(toView(data as Row, now));
}
