import type { MergedSlot } from "@/lib/booking/slots";
import type { IsoDate } from "@/lib/booking/time";
import { doctorOffersService, getDoctorById, getServiceById } from "@/lib/catalog";

/**
 * Booking wizard state machine — pure, framework-free and unit-tested.
 * Changing an earlier choice clears dependent later choices, so the wizard can
 * never hold an inconsistent combination (e.g. a doctor who doesn't offer the service).
 */

export const STEPS = ["service", "doctor", "date", "time", "details", "review"] as const;
export type StepId = (typeof STEPS)[number];
export const ANY_DOCTOR = "any" as const;

export interface PatientDraft {
  name: string;
  phone: string;
  email: string;
  notes: string;
}

export const EMPTY_PATIENT: PatientDraft = { name: "", phone: "", email: "", notes: "" };

export type SelectedSlot = Pick<MergedSlot, "startAt" | "endAt" | "time" | "doctorIds">;

export interface WizardState {
  step: number;
  serviceId: string | null;
  /** A doctor id, ANY_DOCTOR, or null when not chosen yet. */
  doctor: string | null;
  date: IsoDate | null;
  slot: SelectedSlot | null;
  patient: PatientDraft;
  patientValid: boolean;
}

export type WizardAction =
  | { type: "selectService"; serviceId: string }
  | { type: "selectDoctor"; doctor: string }
  | { type: "selectDate"; date: IsoDate }
  | { type: "selectSlot"; slot: SelectedSlot }
  | { type: "updatePatient"; patient: PatientDraft }
  | { type: "confirmPatient"; patient: PatientDraft }
  | { type: "goTo"; step: number }
  | { type: "back" }
  | { type: "slotLost" }
  | { type: "reset" };

export function maxReachableStep(s: WizardState): number {
  if (!s.serviceId) return 0;
  if (!s.doctor) return 1;
  if (!s.date) return 2;
  if (!s.slot) return 3;
  if (!s.patientValid) return 4;
  return 5;
}

export function createInitialState(init?: {
  service?: string | undefined;
  doctor?: string | undefined;
  date?: IsoDate | undefined;
}): WizardState {
  let state: WizardState = {
    step: 0,
    serviceId: null,
    doctor: null,
    date: null,
    slot: null,
    patient: EMPTY_PATIENT,
    patientValid: false,
  };
  const service = init?.service ? getServiceById(init.service) : undefined;
  const doctor = init?.doctor ? getDoctorById(init.doctor) : undefined;
  if (service) state = { ...state, serviceId: service.id };
  if (doctor && (!service || doctorOffersService(doctor, service.id))) state = { ...state, doctor: doctor.id };
  if (state.serviceId && state.doctor && init?.date) state = { ...state, date: init.date };
  return { ...state, step: maxReachableStep(state) };
}

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "selectService": {
      if (!getServiceById(action.serviceId)) return state;
      if (action.serviceId === state.serviceId) return { ...state, step: 1 };
      const doctor =
        state.doctor && state.doctor !== ANY_DOCTOR
          ? (() => {
              const d = getDoctorById(state.doctor);
              return d && doctorOffersService(d, action.serviceId) ? d.id : null;
            })()
          : state.doctor;
      return { ...state, serviceId: action.serviceId, doctor, date: null, slot: null, patientValid: false, step: 1 };
    }
    case "selectDoctor": {
      if (!state.serviceId) return state;
      if (action.doctor !== ANY_DOCTOR) {
        const d = getDoctorById(action.doctor);
        if (!d || !doctorOffersService(d, state.serviceId)) return state;
      }
      if (action.doctor === state.doctor) return { ...state, step: 2 };
      return { ...state, doctor: action.doctor, date: null, slot: null, patientValid: false, step: 2 };
    }
    case "selectDate": {
      if (maxReachableStep(state) < 2) return state;
      if (action.date === state.date) return { ...state, step: 3 };
      return { ...state, date: action.date, slot: null, patientValid: false, step: 3 };
    }
    case "selectSlot": {
      if (maxReachableStep(state) < 3) return state;
      return { ...state, slot: action.slot, step: state.patientValid ? 5 : 4 };
    }
    case "updatePatient":
      return { ...state, patient: action.patient, patientValid: false };
    case "confirmPatient":
      if (!state.slot) return state;
      return { ...state, patient: action.patient, patientValid: true, step: 5 };
    case "goTo":
      if (action.step < 0 || action.step > maxReachableStep(state)) return state;
      return { ...state, step: action.step };
    case "back":
      return { ...state, step: Math.max(0, state.step - 1) };
    case "slotLost":
      return { ...state, slot: null, step: 3 };
    case "reset":
      return createInitialState();
    default:
      return state;
  }
}

/** The doctor the server should book: a specific id, or null for "first available". */
export function requestedDoctorId(state: WizardState): string | null {
  return state.doctor && state.doctor !== ANY_DOCTOR ? state.doctor : null;
}
