import { createServerFn } from "@tanstack/react-start";

import type { ApiResult } from "./errors";
import type {
  AvailabilityRangeInput,
  CreateAppointmentInput,
  Credential,
  DaySlotsInput,
  RescheduleInput,
} from "./schema";
import type { AppointmentView, BookingReceipt, DaySlots, RangeAvailability } from "./types";

/**
 * Public RPC endpoints for booking. Inputs are typed for callers but every
 * handler re-validates with Zod on the server (see booking.server.ts).
 * Unexpected failures are logged server-side and returned as a generic code.
 */

async function guard<T>(run: () => Promise<ApiResult<T>>): Promise<ApiResult<T>> {
  try {
    return await run();
  } catch (error) {
    console.error("[booking] unexpected", error);
    return { ok: false, code: "SERVER" };
  }
}

export const getAvailabilityRangeFn = createServerFn({ method: "GET" })
  .inputValidator((input: AvailabilityRangeInput) => input)
  .handler(({ data }): Promise<ApiResult<RangeAvailability>> =>
    guard(async () => (await import("./booking.server")).getAvailabilityRange(data)),
  );

export const getDaySlotsFn = createServerFn({ method: "GET" })
  .inputValidator((input: DaySlotsInput) => input)
  .handler(({ data }): Promise<ApiResult<DaySlots>> =>
    guard(async () => (await import("./booking.server")).getDaySlots(data)),
  );

export const createAppointmentFn = createServerFn({ method: "POST" })
  .inputValidator((input: CreateAppointmentInput) => input)
  .handler(({ data }): Promise<ApiResult<BookingReceipt>> =>
    guard(async () => (await import("./booking.server")).createAppointment(data)),
  );

export const getAppointmentFn = createServerFn({ method: "POST" })
  .inputValidator((input: Credential) => input)
  .handler(({ data }): Promise<ApiResult<AppointmentView>> =>
    guard(async () => (await import("./booking.server")).getAppointment(data)),
  );

export const cancelAppointmentFn = createServerFn({ method: "POST" })
  .inputValidator((input: Credential) => input)
  .handler(({ data }): Promise<ApiResult<AppointmentView>> =>
    guard(async () => (await import("./booking.server")).cancelAppointment(data)),
  );

export const rescheduleAppointmentFn = createServerFn({ method: "POST" })
  .inputValidator((input: RescheduleInput) => input)
  .handler(({ data }): Promise<ApiResult<AppointmentView>> =>
    guard(async () => (await import("./booking.server")).rescheduleAppointment(data)),
  );
