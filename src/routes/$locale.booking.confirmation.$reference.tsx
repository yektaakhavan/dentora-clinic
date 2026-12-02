import { Link, createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { AppointmentManager } from "@/components/appointments/AppointmentManager";
import { LookupForm } from "@/components/appointments/LookupForm";
import { Button } from "@/components/ui/button";
import { readAccessToken } from "@/features/booking/access-store";
import { REFERENCE_RE, type Credential } from "@/lib/booking/schema";
import type { AppointmentView } from "@/lib/booking/types";
import { useI18n } from "@/lib/i18n/context";
import { staticPageHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/$locale/booking/confirmation/$reference")({
  head: ({ params }) => staticPageHead(params.locale, "confirmation", { noindex: true }),
  component: ConfirmationPage,
});

function ConfirmationPage() {
  const { reference: rawRef } = Route.useParams();
  const reference = rawRef.toUpperCase();
  const { locale, m } = useI18n();
  // undefined = not checked yet (SSR / first paint), null = no token in this tab
  const [credential, setCredential] = useState<Credential | null | undefined>(undefined);
  const [initial, setInitial] = useState<AppointmentView | undefined>(undefined);
  const [fresh, setFresh] = useState(false);

  useEffect(() => {
    const token = REFERENCE_RE.test(reference) ? readAccessToken(reference) : null;
    if (token) {
      setCredential({ kind: "token", reference, token });
      setFresh(true);
    } else setCredential(null);
  }, [reference]);

  return (
    <div className="container-page max-w-3xl pt-12 md:pt-16">
      {fresh ? (
        <header className="mb-8 animate-rise">
          <CheckCircle2 className="size-12 text-success" aria-hidden="true" />
          <h1 className="mt-4 text-4xl text-foreground md:text-5xl" role="status">
            {m.confirmation.title}
          </h1>
          <p className="mt-3 max-w-xl text-muted-foreground">{m.confirmation.lead}</p>
        </header>
      ) : credential === null ? (
        <header className="mb-8">
          <ShieldCheck className="size-10 text-primary" aria-hidden="true" />
          <h1 className="mt-4 text-3xl text-foreground md:text-4xl">{m.confirmation.verifyTitle}</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">{m.confirmation.verifyLead}</p>
        </header>
      ) : null}

      {credential ? (
        <AppointmentManager credential={credential} {...(initial ? { initialData: initial } : {})} />
      ) : credential === null ? (
        <LookupForm
          defaultReference={reference}
          lockReference={REFERENCE_RE.test(reference)}
          onFound={(c, view) => {
            setInitial(view);
            setCredential(c);
          }}
        />
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild variant="outline">
          <Link to="/$locale/booking" params={{ locale }}>
            {m.confirmation.newBooking}
          </Link>
        </Button>
        <Button asChild variant="ghost">
          <Link to="/$locale/appointments" params={{ locale }}>
            {m.nav.manage}
          </Link>
        </Button>
      </div>
    </div>
  );
}
