import type { AppointmentStatus } from "./status";
import type { DaySummary, MergedSlot } from "./slots";
import type { IsoDate } from "./time";

/** Plain DTOs exchanged between server functions and the UI. */

export interface RangeAvailability {
  timeZone: string;
  days: Record<IsoDate, DaySummary>;
}

export interface DaySlots {
  timeZone: string;
  date: IsoDate;
  slots: MergedSlot[];
}

export interface BookingReceipt {
  reference: string;
  /** Returned once; lets this browser view the booking without re-verifying. */
  accessToken: string;
}

export interface AppointmentView {
  reference: string;
  status: AppointmentStatus;
  serviceId: string;
  doctorId: string;
  startAt: string;
  endAt: string;
  patientName: string;
  patientPhoneMasked: string;
  patientEmailMasked: string | null;
  createdAt: string;
  rescheduleCount: number;
  canCancel: boolean;
  canReschedule: boolean;
  /** Last moment changes are allowed (ISO). */
  changeDeadline: string;
}
