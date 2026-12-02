import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Search } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBookingApi } from "@/features/booking/api";
import type { BookingErrorCode } from "@/lib/booking/errors";
import { isValidPhone, referenceSchema, type Credential, type ValidationKey } from "@/lib/booking/schema";
import type { AppointmentView } from "@/lib/booking/types";
import { useI18n } from "@/lib/i18n/context";

const lookupSchema = z.object({
  reference: referenceSchema,
  phone: z.string().trim().min(1, "phoneRequired").refine(isValidPhone, "phoneInvalid"),
});
type LookupValues = z.input<typeof lookupSchema>;

/** Verifies reference + phone on the server before any details are shown. */
export function LookupForm({
  defaultReference = "",
  lockReference = false,
  onFound,
}: {
  defaultReference?: string;
  lockReference?: boolean;
  onFound: (credential: Credential, view: AppointmentView) => void;
}) {
  const { m } = useI18n();
  const api = useBookingApi();
  const [error, setError] = useState<BookingErrorCode | null>(null);
  const form = useForm<LookupValues, unknown, z.output<typeof lookupSchema>>({
    resolver: zodResolver(lookupSchema),
    defaultValues: { reference: defaultReference, phone: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    const credential: Credential = { kind: "phone", reference: values.reference, phone: values.phone };
    const result = await api.getAppointment(credential);
    if (result.ok) onFound(credential, result.data);
    else setError(result.code);
  });

  const msg = (k?: string) => (k ? (m.validation[k as ValidationKey] ?? m.errors.VALIDATION) : null);

  return (
    <form noValidate onSubmit={onSubmit} className="surface grid gap-5 p-5 md:grid-cols-[1fr_1fr_auto] md:items-start md:p-6">
      <div>
        <Label htmlFor="lookup-ref" className="mb-1.5 block text-sm">
          {m.appointments.reference}
        </Label>
        <Input
          id="lookup-ref"
          dir="ltr"
          autoComplete="off"
          placeholder={m.appointments.referencePlaceholder}
          readOnly={lockReference}
          aria-invalid={Boolean(errors.reference)}
          aria-describedby={errors.reference ? "lookup-ref-error" : undefined}
          className="h-11 rounded-xl font-mono uppercase tracking-wider rtl:text-end"
          {...form.register("reference")}
        />
        {errors.reference ? (
          <p id="lookup-ref-error" role="alert" className="mt-1.5 text-sm text-destructive">
            {msg(errors.reference.message)}
          </p>
        ) : null}
      </div>
      <div>
        <Label htmlFor="lookup-phone" className="mb-1.5 block text-sm">
          {m.appointments.phone}
        </Label>
        <Input
          id="lookup-phone"
          type="tel"
          inputMode="tel"
          dir="ltr"
          autoComplete="tel"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "lookup-phone-error" : undefined}
          className="h-11 rounded-xl rtl:text-end"
          {...form.register("phone")}
        />
        {errors.phone ? (
          <p id="lookup-phone-error" role="alert" className="mt-1.5 text-sm text-destructive">
            {msg(errors.phone.message)}
          </p>
        ) : null}
      </div>
      <Button type="submit" size="lg" className="md:mt-6" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="animate-spin" /> : <Search />}
        {isSubmitting ? m.appointments.finding : m.appointments.find}
      </Button>
      {error ? (
        <p role="alert" className="rounded-xl bg-destructive-soft p-3 text-sm text-destructive md:col-span-3">
          {m.errors[error]}
        </p>
      ) : null}
    </form>
  );
}
