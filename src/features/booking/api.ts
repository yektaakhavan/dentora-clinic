import { createContext, useContext } from "react";

import {
  cancelAppointmentFn,
  createAppointmentFn,
  getAppointmentFn,
  getAvailabilityRangeFn,
  getDaySlotsFn,
  rescheduleAppointmentFn,
} from "@/lib/booking/booking.functions";
import type { ApiResult, BookingErrorCode } from "@/lib/booking/errors";
import type {
  AvailabilityRangeInput,
  CreateAppointmentInput,
  Credential,
  DaySlotsInput,
  RescheduleInput,
} from "@/lib/booking/schema";
import type {
  AppointmentView,
  BookingReceipt,
  DaySlots,
  RangeAvailability,
} from "@/lib/booking/types";

/**
 * The UI depends on this interface, not on transport details. Swapping the
 * data source (another API, a mock for tests) needs no page changes.
 */
export interface BookingApi {
  getAvailabilityRange(input: AvailabilityRangeInput): Promise<ApiResult<RangeAvailability>>;
  getDaySlots(input: DaySlotsInput): Promise<ApiResult<DaySlots>>;
  createAppointment(input: CreateAppointmentInput): Promise<ApiResult<BookingReceipt>>;
  getAppointment(input: Credential): Promise<ApiResult<AppointmentView>>;
  cancelAppointment(input: Credential): Promise<ApiResult<AppointmentView>>;
  rescheduleAppointment(input: RescheduleInput): Promise<ApiResult<AppointmentView>>;
}

async function network<T>(run: () => Promise<ApiResult<T>>): Promise<ApiResult<T>> {
  try {
    return await run();
  } catch {
    return { ok: false, code: "NETWORK" };
  }
}

export const serverBookingApi: BookingApi = {
  getAvailabilityRange: (data) => network(() => getAvailabilityRangeFn({ data })),
  getDaySlots: (data) => network(() => getDaySlotsFn({ data })),
  createAppointment: (data) => network(() => createAppointmentFn({ data })),
  getAppointment: (data) => network(() => getAppointmentFn({ data })),
  cancelAppointment: (data) => network(() => cancelAppointmentFn({ data })),
  rescheduleAppointment: (data) => network(() => rescheduleAppointmentFn({ data })),
};

export const BookingApiContext = createContext<BookingApi>(serverBookingApi);

export function useBookingApi(): BookingApi {
  return useContext(BookingApiContext);
}

/** Throws so react-query surfaces failures as `error` with the code as message. */
export async function unwrap<T>(promise: Promise<ApiResult<T>>): Promise<T> {
  const result = await promise;
  if (!result.ok) throw new BookingApiError(result.code);
  return result.data;
}

export class BookingApiError extends Error {
  readonly code: BookingErrorCode;
  constructor(code: BookingErrorCode) {
    super(code);
    this.code = code;
  }
}
