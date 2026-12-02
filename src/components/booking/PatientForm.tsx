import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { useEffect, useId } from "react";
import { useForm, type FieldError } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PatientDraft } from "@/features/booking/wizard";
import { patientSchema, type ValidationKey } from "@/lib/booking/schema";
import { useI18n } from "@/lib/i18n/context";

export function PatientForm({
  defaultValues,
  onChange,
  onSubmit,
}: {
  defaultValues: PatientDraft;
  onChange: (values: PatientDraft) => void;
  onSubmit: (values: PatientDraft) => void;
}) {
  const { m } = useI18n();
  const uid = useId();
  const form = useForm<PatientDraft>({
    resolver: zodResolver(patientSchema),
    defaultValues,
    mode: "onTouched",
  });
  const { register, handleSubmit, formState, watch } = form;

  // Keep the draft in wizard state so going back never loses typed values.
  useEffect(() => {
    const sub = watch((values) => {
      onChange({
        name: values.name ?? "",
        phone: values.phone ?? "",
        email: values.email ?? "",
        notes: values.notes ?? "",
      });
    });
    return () => sub.unsubscribe();
  }, [watch, onChange]);

  const errorText = (err: FieldError | undefined) =>
    err?.message ? (m.validation[err.message as ValidationKey] ?? m.errors.VALIDATION) : null;

  const field = (
    name: keyof PatientDraft,
    label: string,
    opts: { hint?: string; optional?: boolean; type?: string; autoComplete?: string; inputMode?: "tel" | "email" | "text"; dir?: "ltr" },
  ) => {
    const id = `${uid}-${name}`;
    const err = errorText(formState.errors[name]);
    const describedBy = [opts.hint ? `${id}-hint` : null, err ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
    return (
      <div>
        <Label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 text-sm font-medium">
          {label}
          {opts.optional ? <span className="text-xs font-normal text-muted-foreground">({m.booking.details.optional})</span> : null}
        </Label>
        {name === "notes" ? (
          <Textarea
            id={id}
            rows={3}
            maxLength={500}
            aria-invalid={Boolean(err)}
            aria-describedby={describedBy}
            className="rounded-xl"
            {...register(name)}
          />
        ) : (
          <Input
            id={id}
            type={opts.type ?? "text"}
            inputMode={opts.inputMode}
            autoComplete={opts.autoComplete}
            dir={opts.dir}
            aria-invalid={Boolean(err)}
            aria-describedby={describedBy}
            aria-required={!opts.optional}
            className="h-11 rounded-xl rtl:[&[dir=ltr]]:text-end"
            {...register(name)}
          />
        )}
        {opts.hint ? (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">
            {opts.hint}
          </p>
        ) : null}
        {err ? (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-destructive">
            {err}
          </p>
        ) : null}
      </div>
    );
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        {field("name", m.booking.details.name, { autoComplete: "name" })}
        {field("phone", m.booking.details.phone, {
          type: "tel",
          inputMode: "tel",
          autoComplete: "tel",
          hint: m.booking.details.phoneHint,
          dir: "ltr",
        })}
      </div>
      {field("email", m.booking.details.email, {
        type: "email",
        inputMode: "email",
        autoComplete: "email",
        optional: true,
        hint: m.booking.details.emailHint,
        dir: "ltr",
      })}
      {field("notes", m.booking.details.notes, { optional: true, hint: m.booking.details.notesHint })}
      <p className="flex items-start gap-2 rounded-xl bg-muted p-3 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        {m.booking.details.privacy}
      </p>
      <Button type="submit" size="lg">
        {m.booking.details.submit}
      </Button>
    </form>
  );
}
