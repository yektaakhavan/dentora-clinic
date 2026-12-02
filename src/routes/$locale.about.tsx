import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/shared/PageHeader";
import { useI18n } from "@/lib/i18n/context";
import { staticPageHead } from "@/lib/i18n/head";

export const Route = createFileRoute("/$locale/about")({
  head: ({ params }) => staticPageHead(params.locale, "about"),
  component: AboutPage,
});

function AboutPage() {
  const { m } = useI18n();
  const blocks = [
    { title: m.about.approachTitle, items: m.about.approach },
    { title: m.about.demoTitle, items: m.about.demo },
    { title: m.about.privacyTitle, items: m.about.privacy },
  ];
  return (
    <>
      <PageHeader eyebrow={m.nav.about} title={m.about.title} lead={m.about.lead} />
      <div className="container-page grid gap-6 md:grid-cols-3">
        {blocks.map((b) => (
          <section key={b.title} className="surface p-6">
            <h2 className="text-xl text-foreground">{b.title}</h2>
            <ul className="mt-4 list-disc space-y-3 ps-5 text-sm leading-relaxed text-muted-foreground">
              {b.items.map((i) => <li key={i}>{i}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
