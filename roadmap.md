# DENTORA roadmap

## Phase 1 (this build)
- [x] Backend: appointments table with DB-level overlap prevention
- [x] Design system, light/dark theme without flash
- [x] EN/FA routing (`/en`, `/fa`), RTL, translated metadata
- [x] Pages: home, services, service detail, doctors (filters), doctor profile, about, contact
- [x] Booking wizard (service → dentist → date → time → details → review → confirm)
- [x] Gregorian + Jalali calendar as an independent option
- [x] Server-side validation + booking, confirmation page, add-to-calendar
- [x] Appointment lookup (reference + phone), cancel, reschedule
- [x] Unit + component tests; browser E2E checks
- [x] README

## Phase 2 (deferred)
- Admin panel with real auth + roles
- Doctor schedule management in the database
- Reminders (email/SMS), patient accounts
- Rate limiting at the edge
