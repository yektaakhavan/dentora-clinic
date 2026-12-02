import { AlertCircle, ArrowLeft, CalendarDays, Clock, Loader2, Pencil, Stethoscope, User } from "lucide-react";
import { useCallback, useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useBookingApi } from "@/features/booking/api";
import { useInvalidateAvailability } from "@/features/booking/hooks";
import {
  ANY_DOCTOR,
  STEPS,
  createInitialState,
  maxReachableStep,
  requestedDoctorId,
  wizardReducer,
  type PatientDraft,
  type WizardState,
} from "@/features/booking/wizard";
import { useCalendarPreference } from "@/hooks/use-calendar-preference";
import { CLINIC_CONFIG } from "@/lib/booking/config";
import { isSlotError, type BookingErrorCode } from "@/lib/booking/errors";
import type { IsoDate } from "@/lib/booking/time";
import type { BookingReceipt } from "@/lib/booking/types";
import { getDoctorById, getServiceById } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n/context";
import { formatCalendarDate, formatCurrency, formatTime } from "@/lib/i18n/format";

import { AvailabilityCalendar } from "./AvailabilityCalendar";
import { DoctorStep, ServiceStep } from "./ChoiceSteps";
import { PatientForm } from "./PatientForm";
import { SlotPicker } from "./SlotPicker";
import { StepIndicator } from "./StepIndicator";

export interface BookingWizardProps {
  initial?: { service?: string | undefined; doctor?: string | undefined; date?: IsoDate | undefined };
  onBooked: (receipt: BookingReceipt) => void;
}

export function BookingWizard({ initial, onBooked }: BookingWizardProps) {
  const { locale, m } = useI18n();
  const api = useBookingApi();
  const invalidate = useInvalidateAvailability();
  const [state, dispatch] = useReducer(wizardReducer, initial, createInitialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<BookingErrorCode | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const maxStep = maxReachableStep(state);
  const stepId = STEPS[state.step] ?? "service";

  // Move focus to the new step heading so keyboard & screen reader users follow along.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [state.step]);

  const onPatientChange = useCallback((patient: PatientDraft) => dispatch({ type: "updatePatient", patient }), []);

  const submit = async () => {
    if (!state.serviceId || !state.slot || submitting) return;
    setSubmitting(true);
    setError(null);
    const result = await api.createAppointment({
      serviceId: state.serviceId,
      doctorId: requestedDoctorId(state),
      startAt: state.slot.startAt,
      locale,
      patient: state.patient,
    });
    setSubmitting(false);
    if (result.ok) {
      invalidate();
      onBooked(result.data);
      return;
    }
    setError(result.code);
    toast.error(m.errors[result.code]);
    if (isSlotError(result.code)) {
      invalidate();
      dispatch({ type: "slotLost" });
    }
  };

  const titles: Record<(typeof STEPS)[number], { title: string; lead: string }> = {
    service: m.booking.service,
    doctor: m.booking.doctor,
    date: m.booking.date,
    time: { title: m.booking.time.title, lead: state.date ? m.booking.time.lead(formatCalendarDate(state.date, locale, "gregory")) : "" },
    details: m.booking.details,
    review: m.booking.review,
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0">
        <StepIndicator current={state.step} maxReachable={maxStep} onGoTo={(step) => dispatch({ type: "goTo", step })} />

        <section className="surface mt-6 p-5 md:p-8" aria-labelledby="step-heading">
          <div className="mb-6 flex items-start gap-3">
            {state.step > 0 ? (
              <Button variant="ghost" size="icon-sm" onClick={() => dispatch({ type: "back" })} aria-label={m.common.back} className="-ms-2 mt-0.5 shrink-0">
                <ArrowLeft className="rtl-flip" />
              </Button>
            ) : null}
            <div>
              <h2 id="step-heading" ref={headingRef} tabIndex={-1} className="text-2xl text-foreground outline-none md:text-3xl">
                {titles[stepId].title}
              </h2>
              {stepId === "time" && state.date ? <TimeLead date={state.date} /> : titles[stepId].lead ? <p className="mt-1.5 text-sm text-muted-foreground">{titles[stepId].lead}</p> : null}
            </div>
          </div>

          <div key={stepId} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            {stepId === "service" ? (
              <ServiceStep selected={state.serviceId} onSelect={(serviceId) => dispatch({ type: "selectService", serviceId })} />
            ) : null}
            {stepId === "doctor" && state.serviceId ? (
              <DoctorStep serviceId={state.serviceId} selected={state.doctor} onSelect={(doctor) => dispatch({ type: "selectDoctor", doctor })} />
            ) : null}
            {stepId === "date" && state.serviceId ? (
              <AvailabilityCalendar
                serviceId={state.serviceId}
                doctorId={requestedDoctorId(state)}
                selected={state.date}
                onSelect={(date) => dispatch({ type: "selectDate", date })}
              />
            ) : null}
            {stepId === "time" && state.serviceId && state.date ? (
              <SlotPicker
                serviceId={state.serviceId}
                doctorId={requestedDoctorId(state)}
                date={state.date}
                selected={state.slot?.startAt ?? null}
                onSelect={(slot) => dispatch({ type: "selectSlot", slot })}
              />
            ) : null}
            {stepId === "details" ? (
              <PatientForm
                defaultValues={state.patient}
                onChange={onPatientChange}
                onSubmit={(patient) => dispatch({ type: "confirmPatient", patient })}
              />
            ) : null}
            {stepId === "review" ? (
              <ReviewStep state={state} submitting={submitting} error={error} onEdit={(step) => dispatch({ type: "goTo", step })} onConfirm={submit} />
            ) : null}
          </div>
        </section>
      </div>

      <aside className="hidden lg:block" aria-label={m.booking.summary}>
        <div className="surface sticky top-24 p-5">
          <h2 className="font-sans text-sm font-semibold text-foreground">{m.booking.summary}</h2>
          <Summary state={state} onEdit={(step) => dispatch({ type: "goTo", step })} compact />
        </div>
      </aside>
    </div>
  );
}

function TimeLead({ date }: { date: IsoDate }) {
  const { locale, m } = useI18n();
  const [calendar] = useCalendarPreference(locale);
  return <p className="mt-1.5 text-sm text-muted-foreground">{m.booking.time.lead(formatCalendarDate(date, locale, calendar))}</p>;
}

function useSummaryRows(state: WizardState) {
  const { locale, m, n } = useI18n();
  const [calendar] = useCalendarPreference(locale);
  const service = state.serviceId ? getServiceById(state.serviceId) : undefined;
  const doctor = state.doctor && state.doctor !== ANY_DOCTOR ? getDoctorById(state.doctor) : undefined;
  const rows: { step: number; icon: typeof User; label: string; value: ReactNode | null }[] = [
    { step: 0, icon: Stethoscope, label: m.booking.review.service, value: service?.name[locale] ?? null },
    {
      step: 1,
      icon: User,
      label: m.booking.review.doctor,
      value: state.doctor === ANY_DOCTOR ? m.booking.review.anyDoctor : (doctor?.name[locale] ?? null),
    },
    { step: 2, icon: CalendarDays, label: m.booking.review.date, value: state.date ? formatCalendarDate(state.date, locale, calendar) : null },
    {
      step: 3,
      icon: Clock,
      label: m.booking.review.time,
      value: state.slot
        ? `${formatTime(state.slot.startAt, locale, CLINIC_CONFIG.timeZone)} – ${formatTime(state.slot.endAt, locale, CLINIC_CONFIG.timeZone)}`
        : null,
    },
  ];
  const extras = service
    ? [
        { label: m.booking.review.duration, value: m.common.minutes(n(service.durationMinutes)) },
        {
          label: m.booking.review.price,
          value: m.common.priceRange(
            formatCurrency(service.samplePrice.min, service.samplePrice.currency, locale),
            formatCurrency(service.samplePrice.max, service.samplePrice.currency, locale),
          ),
        },
      ]
    : [];
  return { rows, extras };
}

function Summary({ state, onEdit, compact = false }: { state: WizardState; onEdit: (step: number) => void; compact?: boolean }) {
  const { m } = useI18n();
  const { rows, extras } = useSummaryRows(state);
  const max = maxReachableStep(state);
  return (
    <dl className={compact ? "mt-4 space-y-4 text-sm" : "divide-y divide-border text-sm"}>
      {rows.map(({ step, icon: Icon, label, value }) => (
        <div key={label} className={compact ? "flex gap-3" : "flex items-start gap-3 py-4"}>
          <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className={value ? "mt-0.5 font-medium text-foreground" : "mt-0.5 text-muted-foreground/60"}>{value ?? "—"}</dd>
          </div>
          {value && step <= max ? (
            <Button variant="ghost" size="sm" className="-me-2 h-8 px-2.5" onClick={() => onEdit(step)}>
              <Pencil className="size-3.5" />
              <span className={compact ? "sr-only" : undefined}>{m.booking.review.edit}</span>
              <span className="sr-only">: {label}</span>
            </Button>
          ) : null}
        </div>
      ))}
      {extras.map((e) => (
        <div key={e.label} className={compact ? "flex justify-between gap-3 border-t border-border pt-3" : "flex justify-between gap-3 py-4"}>
          <dt className="text-muted-foreground">{e.label}</dt>
          <dd className="font-medium text-foreground">{e.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function ReviewStep({
  state,
  submitting,
  error,
  onEdit,
  onConfirm,
}: {
  state: WizardState;
  submitting: boolean;
  error: BookingErrorCode | null;
  onEdit: (step: number) => void;
  onConfirm: () => void;
}) {
  const { m } = useI18n();
  return (
    <div>
      <Summary state={state} onEdit={onEdit} />
      <div className="mt-2 flex items-start gap-3 border-t border-border py-4 text-sm">
        <User className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{m.booking.review.patient}</p>
          <p className="mt-0.5 font-medium text-foreground">{state.patient.name}</p>
          <p className="text-muted-foreground" dir="ltr" style={{ textAlign: "start" }}>
            {state.patient.phone}
            {state.patient.email ? ` · ${state.patient.email}` : ""}
          </p>
        </div>
        <Button variant="ghost" size="sm" className="-me-2 h-8 px-2.5" onClick={() => onEdit(4)}>
          <Pencil className="size-3.5" />
          {m.booking.review.edit}
          <span className="sr-only">: {m.booking.review.patient}</span>
        </Button>
      </div>

      {error ? (
        <div role="alert" className="mt-2 flex items-start gap-2 rounded-xl bg-destructive-soft p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {m.errors[error]}
        </div>
      ) : null}

      <p className="mt-4 text-xs text-muted-foreground">{m.booking.review.terms}</p>
      <Button size="lg" className="mt-4 w-full sm:w-auto" onClick={onConfirm} disabled={submitting} aria-busy={submitting} data-testid="confirm-booking">
        {submitting ? <Loader2 className="animate-spin" /> : null}
        {submitting ? m.booking.review.submitting : m.booking.review.confirm}
      </Button>
      <p className="sr-only" role="status" aria-live="polite">
        {submitting ? m.booking.review.submitting : ""}
      </p>
    </div>
  );
}
