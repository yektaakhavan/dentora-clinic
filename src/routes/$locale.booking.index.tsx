import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";

import { BookingWizard } from "@/components/booking/BookingWizard";
import { PageHeader } from "@/components/shared/PageHeader";
import { saveAccessToken } from "@/features/booking/access-store";
import { isIsoDate } from "@/lib/booking/time";
import { useI18n } from "@/lib/i18n/context";
import { staticPageHead } from "@/lib/i18n/head";

// Only non-personal identifiers are ever placed in the URL.
const searchSchema = z.object({
  service: z.string().regex(/^[a-z-]{2,40}$/).optional().catch(undefined),
  doctor: z.string().regex(/^[a-z-]{2,60}$/).optional().catch(undefined),
  date: z.string().refine(isIsoDate).optional().catch(undefined),
});

export const Route = createFileRoute("/$locale/booking/")({
  validateSearch: (search) => searchSchema.parse(search),
  // Live availability is user-driven; render the wizard in the browser only.
  ssr: "data-only",
  head: ({ params }) => staticPageHead(params.locale, "booking"),
  component: BookingPage,
});

function BookingPage() {
  const { locale, m } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate();

  return (
    <>
      <PageHeader eyebrow={m.common.bookAppointment} title={m.booking.title} lead={m.booking.lead} className="pb-8 md:pb-10" />
      <div className="container-page">
        <BookingWizard
          initial={search}
          onBooked={({ reference, accessToken }) => {
            saveAccessToken(reference, accessToken);
            void navigate({ to: "/$locale/booking/confirmation/$reference", params: { locale, reference } });
          }}
        />
      </div>
    </>
  );
}
