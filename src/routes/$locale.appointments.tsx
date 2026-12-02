import { createFileRoute } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { AppointmentManager } from "@/components/appointments/AppointmentManager";
import { LookupForm } from "@/components/appointments/LookupForm";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { REFERENCE_RE, type Credential } from "@/lib/booking/schema";
import type { AppointmentView } from "@/lib/booking/types";
import { CLINIC_CONFIG } from "@/lib/booking/config";
import { useI18n } from "@/lib/i18n/context";
import { staticPageHead } from "@/lib/i18n/head";

const searchSchema = z.object({
  ref: z
    .string()
    .transform((v) => v.toUpperCase())
    .refine((v) => REFERENCE_RE.test(v))
    .optional()
    .catch(undefined),
});

export const Route = createFileRoute("/$locale/appointments")({
  validateSearch: (search) => searchSchema.parse(search),
  head: ({ params }) => staticPageHead(params.locale, "appointments", { noindex: true }),
  component: AppointmentsPage,
});

function AppointmentsPage() {
  const { m, n } = useI18n();
  const { ref } = Route.useSearch();
  // Credential lives only in memory — the phone number never touches the URL or storage.
  const [found, setFound] = useState<{ credential: Credential; view: AppointmentView } | null>(null);

  return (
    <>
      <PageHeader eyebrow={m.nav.manage} title={m.appointments.title} lead={m.appointments.lead}>
        <p className="mt-3 text-sm text-muted-foreground">{m.appointments.policy(n(CLINIC_CONFIG.cancellationCutoffHours))}</p>
      </PageHeader>
      <div className="container-page max-w-3xl">
        {found ? (
          <>
            <AppointmentManager credential={found.credential} initialData={found.view} />
            <Button variant="ghost" className="mt-6" onClick={() => setFound(null)}>
              <RotateCcw />
              {m.appointments.another}
            </Button>
          </>
        ) : (
          <LookupForm defaultReference={ref ?? ""} onFound={(credential, view) => setFound({ credential, view })} />
        )}
      </div>
    </>
  );
}
