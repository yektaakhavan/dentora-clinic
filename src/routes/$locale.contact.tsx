import { createFileRoute } from "@tanstack/react-router";

import { ContactList, OpeningHours } from "@/components/shared/ContactDetails";
import { PageHeader } from "@/components/shared/PageHeader";
import { useI18n } from "@/lib/i18n/context";
import { staticPageHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/$locale/contact")({
  head: ({ params }) => staticPageHead(params.locale, "contact"),
  component: ContactPage,
});

function ContactPage() {
  const { m } = useI18n();
  return (
    <>
      <PageHeader eyebrow={m.nav.contact} title={m.contact.title} lead={m.contact.lead}>
        <p className="mt-3 text-sm text-muted-foreground">{m.contact.note}</p>
      </PageHeader>
      <div className="container-page grid gap-6 lg:grid-cols-2">
        <section className="surface p-6"><ContactList /></section>
        <section className="surface p-6">
          <h2 className="mb-3 font-sans text-sm font-semibold text-foreground">{m.contact.hours}</h2>
          <OpeningHours />
        </section>
      </div>
    </>
  );
}
