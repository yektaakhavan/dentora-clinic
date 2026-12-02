import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarClock, CalendarPlus, Copy, Download, Loader2, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AvailabilityCalendar } from "@/components/booking/AvailabilityCalendar";
import { SlotPicker } from "@/components/booking/SlotPicker";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BookingApiError, unwrap, useBookingApi } from "@/features/booking/api";
import { downloadIcs, googleCalendarUrl, type CalendarEventInput } from "@/features/booking/calendar-export";
import { useInvalidateAvailability } from "@/features/booking/hooks";
import { useCalendarPreference } from "@/hooks/use-calendar-preference";
import { CLINIC } from "@/data/clinic";
import { CLINIC_CONFIG } from "@/lib/booking/config";
import { isSlotError, type BookingErrorCode } from "@/lib/booking/errors";
import type { Credential } from "@/lib/booking/schema";
import type { MergedSlot } from "@/lib/booking/slots";
import type { AppointmentStatus } from "@/lib/booking/status";
import type { IsoDate } from "@/lib/booking/time";
import type { AppointmentView } from "@/lib/booking/types";
import { getDoctorById, getServiceById } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n/context";
import { formatDateTime, formatInstantDate, formatTime } from "@/lib/i18n/format";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<AppointmentStatus, string> = {
  pending: "bg-warning-soft text-warning",
  confirmed: "bg-success-soft text-success",
  cancelled: "bg-destructive-soft text-destructive",
  completed: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const { m } = useI18n();
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", STATUS_STYLE[status])} data-testid="appointment-status">
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {m.appointments.statuses[status]}
    </span>
  );
}

export function appointmentQueryKey(reference: string) {
  return ["appointment", reference] as const;
}

export function AppointmentManager({
  credential,
  initialData,
}: {
  credential: Credential;
  initialData?: AppointmentView;
}) {
  const { locale, m, n } = useI18n();
  const api = useBookingApi();
  const qc = useQueryClient();
  const [calendar] = useCalendarPreference(locale);
  const tz = CLINIC_CONFIG.timeZone;

  const query = useQuery({
    queryKey: appointmentQueryKey(credential.reference),
    queryFn: () => unwrap(api.getAppointment(credential)),
    retry: false,
    ...(initialData ? { initialData } : {}),
  });

  const cancel = useMutation({
    mutationFn: () => unwrap(api.cancelAppointment(credential)),
    onSuccess: (view) => {
      qc.setQueryData(appointmentQueryKey(credential.reference), view);
      void qc.invalidateQueries({ queryKey: ["availability"] });
      toast.success(m.appointments.cancel.done);
    },
    onError: (e) => toast.error(m.errors[e instanceof BookingApiError ? e.code : "SERVER"]),
  });

  if (query.isPending) {
    return (
      <div className="flex min-h-48 items-center justify-center" role="status">
        <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
        <span className="sr-only">{m.common.loading}</span>
      </div>
    );
  }
  if (query.isError) {
    const code: BookingErrorCode = query.error instanceof BookingApiError ? query.error.code : "SERVER";
    return (
      <p role="alert" className="rounded-2xl bg-destructive-soft p-4 text-sm text-destructive">
        {m.errors[code]}
      </p>
    );
  }

  const a = query.data;
  const service = getServiceById(a.serviceId);
  const doctor = getDoctorById(a.doctorId);
  const serviceName = service?.name[locale] ?? a.serviceId;
  const doctorName = doctor?.name[locale] ?? a.doctorId;
  const event: CalendarEventInput = {
    reference: a.reference,
    title: `${serviceName} — ${doctorName}`,
    description: `DENTORA (demo) · ${m.confirmation.reference}: ${a.reference}`,
    location: CLINIC.address[locale],
    startAt: a.startAt,
    endAt: a.endAt,
  };
  const active = a.status === "confirmed" || a.status === "pending";

  return (
    <article className="surface overflow-hidden" aria-labelledby="appt-title" data-testid="appointment-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/50 px-5 py-4 md:px-7">
        <div>
          <p className="text-xs text-muted-foreground">{m.confirmation.reference}</p>
          <p className="flex items-center gap-2 font-mono text-lg font-semibold tracking-wider text-foreground" dir="ltr" data-testid="reference">
            {a.reference}
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={m.confirmation.copy}
              onClick={() => {
                void navigator.clipboard?.writeText(a.reference).then(() => toast.success(m.confirmation.copied));
              }}
            >
              <Copy />
            </Button>
          </p>
        </div>
        <StatusBadge status={a.status} />
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-[auto_1fr] md:p-7">
        {doctor ? (
          <img src={doctor.image} alt="" width={96} height={120} className="h-28 w-24 rounded-2xl bg-muted object-cover" />
        ) : null}
        <div>
          <h2 id="appt-title" className="text-2xl text-foreground">
            {serviceName}
          </h2>
          <p className="mt-1 text-muted-foreground">{doctorName}</p>
          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">{m.booking.review.date}</dt>
              <dd className="mt-0.5 font-medium text-foreground">{formatInstantDate(a.startAt, locale, calendar, tz)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{m.booking.review.time}</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {formatTime(a.startAt, locale, tz)} – {formatTime(a.endAt, locale, tz)}
                {service ? <span className="text-muted-foreground"> · {m.common.minutes(n(service.durationMinutes))}</span> : null}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{m.booking.review.patient}</dt>
              <dd className="mt-0.5 font-medium text-foreground">{a.patientName}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{m.appointments.contact}</dt>
              <dd className="mt-0.5 text-foreground" dir="ltr" style={{ textAlign: "start" }}>
                {a.patientPhoneMasked}
                {a.patientEmailMasked ? ` · ${a.patientEmailMasked}` : ""}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {active ? (
        <div className="space-y-4 border-t border-border px-5 py-5 md:px-7">
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer">
                <CalendarPlus />
                {m.confirmation.google}
              </a>
            </Button>
            <Button variant="outline" size="sm" onClick={() => downloadIcs(event)}>
              <Download />
              {m.confirmation.ics}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {a.canCancel || a.canReschedule
              ? m.appointments.deadline(formatDateTime(a.changeDeadline, locale, calendar, tz))
              : m.appointments.locked}
            {" · "}
            {m.appointments.policy(n(CLINIC_CONFIG.cancellationCutoffHours))}
          </p>
          <div className="flex flex-wrap gap-2">
            {a.canReschedule ? <RescheduleDialog appointment={a} credential={credential} /> : null}
            {a.canCancel ? (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" className="text-destructive hover:bg-destructive-soft hover:text-destructive">
                    <XCircle />
                    {m.appointments.cancel.action}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-2xl border-border bg-card">
                  <AlertDialogHeader className="text-start sm:text-start">
                    <AlertDialogTitle>{m.appointments.cancel.title}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {serviceName} · {doctorName} · {formatDateTime(a.startAt, locale, calendar, tz)}
                      <br />
                      {m.appointments.cancel.body}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="gap-2">
                    <AlertDialogCancel className="rounded-full">{m.appointments.cancel.keep}</AlertDialogCancel>
                    <AlertDialogAction
                      className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      onClick={() => cancel.mutate()}
                      disabled={cancel.isPending}
                    >
                      {m.appointments.cancel.confirm}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            ) : null}
          </div>
        </div>
      ) : null}
      <p className="sr-only" role="status" aria-live="polite">
        {m.appointments.status}: {m.appointments.statuses[a.status]}
      </p>
    </article>
  );
}

function RescheduleDialog({ appointment, credential }: { appointment: AppointmentView; credential: Credential }) {
  const { m, n, dir } = useI18n();
  const api = useBookingApi();
  const qc = useQueryClient();
  const invalidate = useInvalidateAvailability();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<IsoDate | null>(null);
  const [slot, setSlot] = useState<MergedSlot | null>(null);

  const mutation = useMutation({
    mutationFn: (startAt: string) => unwrap(api.rescheduleAppointment({ credential, startAt })),
    onSuccess: (view) => {
      qc.setQueryData(appointmentQueryKey(credential.reference), view);
      invalidate();
      toast.success(m.appointments.reschedule.done);
      setOpen(false);
      setDate(null);
      setSlot(null);
    },
    onError: (e) => {
      const code = e instanceof BookingApiError ? e.code : "SERVER";
      toast.error(m.errors[code]);
      if (isSlotError(code)) {
        setSlot(null);
        invalidate();
      }
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="soft">
          <CalendarClock />
          {m.appointments.reschedule.action}
        </Button>
      </DialogTrigger>
      <DialogContent dir={dir} className="max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl border-border bg-card">
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle className="font-display text-2xl">{m.appointments.reschedule.title}</DialogTitle>
          <DialogDescription>
            {m.appointments.reschedule.lead}{" "}
            {m.appointments.reschedule.remaining(n(CLINIC_CONFIG.maxReschedules - appointment.rescheduleCount))}
          </DialogDescription>
        </DialogHeader>
        <AvailabilityCalendar
          serviceId={appointment.serviceId}
          doctorId={appointment.doctorId}
          selected={date}
          onSelect={(d) => {
            setDate(d);
            setSlot(null);
          }}
        />
        {date ? (
          <div className="border-t border-border pt-5">
            <SlotPicker
              serviceId={appointment.serviceId}
              doctorId={appointment.doctorId}
              date={date}
              selected={slot?.startAt ?? null}
              onSelect={setSlot}
            />
          </div>
        ) : null}
        <Button
          size="lg"
          disabled={!slot || mutation.isPending}
          onClick={() => slot && mutation.mutate(slot.startAt)}
          className="justify-self-start"
        >
          {mutation.isPending ? <Loader2 className="animate-spin" /> : null}
          {m.appointments.reschedule.confirm}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
