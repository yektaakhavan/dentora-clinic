import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";

import { DEFAULT_SLOT_RULES } from "@/lib/booking/config";
import { bookingWindow } from "@/lib/booking/slots";
import type { IsoDate } from "@/lib/booking/time";

import { unwrap, useBookingApi } from "./api";

/** "Now" frozen at mount so renders are stable; refreshed when queries refetch. */
export function useNow(): Date {
  const [now] = useState(() => new Date());
  return now;
}

export function useBookingWindow() {
  const now = useNow();
  return bookingWindow(DEFAULT_SLOT_RULES, now);
}

export function useRangeAvailability(params: {
  serviceId: string;
  doctorId: string | null;
  from: IsoDate;
  to: IsoDate;
  enabled?: boolean;
}) {
  const api = useBookingApi();
  const { serviceId, doctorId, from, to, enabled = true } = params;
  return useQuery({
    queryKey: ["availability", serviceId, doctorId, from, to],
    queryFn: () => unwrap(api.getAvailabilityRange({ serviceId, doctorId, from, to })),
    enabled: enabled && from <= to,
    staleTime: 20_000,
  });
}

export function useDaySlots(params: { serviceId: string; doctorId: string | null; date: IsoDate }) {
  const api = useBookingApi();
  const { serviceId, doctorId, date } = params;
  return useQuery({
    queryKey: ["slots", serviceId, doctorId, date],
    queryFn: () => unwrap(api.getDaySlots({ serviceId, doctorId, date })),
    staleTime: 10_000,
  });
}

export function useInvalidateAvailability() {
  const qc = useQueryClient();
  return useCallback(() => {
    void qc.invalidateQueries({ queryKey: ["availability"] });
    void qc.invalidateQueries({ queryKey: ["slots"] });
  }, [qc]);
}
