# DENTORA — Modern Dental Care

A bilingual (English / فارسی) dental clinic website with a **real, server-validated online booking system**. Built as a portfolio project focused on frontend architecture, accessibility, testing and correctness of scheduling logic.

> ⚠️ **Portfolio demo.** All clinic details, dentists, prices, reviews and schedules are fictional sample data. This project has not been reviewed for healthcare privacy or legal compliance and must not be used for real patients.

## Features

- **Pages:** home, about, services + service detail, doctor directory + doctor profile, booking wizard, booking confirmation, appointment management, contact.
- **Bilingual routing:** `/en/...` and `/fa/...`; switching language keeps you on the equivalent page. Full RTL for Persian using CSS logical properties.
- **Independent calendar system:** Gregorian or Jalali (Solar Hijri) is a separate preference from the UI language.
- **Light / dark theme:** follows the system on first visit, persists the choice, no flash of the wrong theme.
- **Doctor directory:** search by name, filter by specialty and service, sort, result count, clear filters, empty state.
- **Multi-step booking wizard:** service → dentist (or first available) → date → time → patient details → review → confirm.
- **Real availability:** slots generated from working hours, breaks, service duration and doctor buffer; past, booked and out-of-hours slots are disabled.
- **Double-booking prevention** at the database level (PostgreSQL exclusion constraint) — two concurrent requests for the same slot result in exactly one booking.
- **Manage appointment:** look up by reference + phone verification, cancel or reschedule (24h cutoff, max 2 reschedules), add to calendar (.ics).
- **Accessibility:** semantic HTML, labelled forms, keyboard-usable calendar, visible focus, screen-reader status announcements, `prefers-reduced-motion`.

## Tech stack

| Area | Technology |
|---|---|
| Framework | React 19, TanStack Start (SSR + server functions), TanStack Router, Vite |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 with semantic design tokens, shadcn/ui, Lucide |
| Forms | React Hook Form + Zod |
| Data | TanStack Query, PostgreSQL (Supabase), Drizzle migrations |
| Dates | date-fns, jalaali-js, IANA time zones |
| Testing | Vitest, React Testing Library |

## Project structure

```text
src/
├── routes/                # File-based routes: $locale.*.tsx (en / fa)
├── components/
│   ├── layout/            # Header, footer, theme & language switchers
│   ├── booking/           # Wizard steps, calendar, slot picker
│   ├── doctors/ services/ home/ shared/ ui/
├── features/booking/      # BookingApi interface, wizard state, hooks, .ics export
├── lib/
│   ├── booking/           # Pure scheduling engine + server code
│   │   ├── slots.ts time.ts availability.ts calendar.ts status.ts
│   │   ├── schema.ts      # Shared Zod schemas
│   │   ├── booking.functions.ts  # Server function endpoints
│   │   └── booking.server.ts     # DB access (server only)
│   └── i18n/messages/     # en.ts, fa.ts (fa typed against en)
├── data/                  # Sample doctors, services, working hours
└── styles.css             # Design tokens (light + dark)
drizzle/migrations/        # SQL schema incl. exclusion constraint
```

## Getting started

```bash
bash init-git-history.sh   # one-time: creates the Git history
bun install          # or npm install
cp .env.example .env # fill in your PostgreSQL / Supabase values
bun run dev          # http://localhost:8080
```

### Scripts

| Command | Description |
|---|---|
| `bun run dev` | Start dev server |
| `bun run build` | Production build |
| `bun run preview` | Preview the production build |
| `bun run test` | Run unit + component tests |
| `bun run lint` | Lint |

### Environment variables

| Variable | Scope | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_PROJECT_ID` | browser | Public client config |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | server | Server client |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | Appointment reads/writes |

Never commit `.env`.

### Database

Apply `drizzle/migrations/0000_migration.sql` to your PostgreSQL database (e.g. `psql "$DATABASE_URL" -f drizzle/migrations/0000_migration.sql`). It creates the `appointments` table, status-transition checks and the `btree_gist` exclusion constraint that prevents overlapping active appointments per doctor.

## Booking architecture

```text
UI (wizard) ──► BookingApi interface ──► server functions ──► booking.server.ts ──► PostgreSQL
                     │                         │
                     └── pure scheduling engine (src/lib/booking) shared by UI, server and tests
```

1. The browser only ever calls the `BookingApi` interface, so the backend can be swapped (or mocked in tests) without touching pages.
2. Slot math is pure and shared; the UI uses it for display, the server re-runs it for validation.
3. On submit the server re-validates everything with Zod: doctor and service exist, doctor offers the service, slot is on the grid, inside working hours, in the future and within the booking window.
4. Insert stores `blocked_until = end + doctor buffer`; the exclusion constraint rejects any overlap atomically — no race window.
5. The response returns a public reference code plus a random access token (only its hash is stored). The token lives in `sessionStorage` only; personal data is never put in URLs or `localStorage`.
6. A reference code alone never reveals patient data: managing a booking requires the reference + the phone number, with attempt lockout.

**Statuses:** `pending → confirmed → completed`, and `pending|confirmed → cancelled`. Invalid transitions are rejected by both app code and the database.

## Data model

- **Service** — id, slug, localized name/description, `durationMinutes`, `samplePrice`.
- **Doctor** — id, slug, localized name/bio, specialty, languages, image, `serviceIds`, `bufferMinutes`.
- **WorkingHours** — doctorId, dayOfWeek, start/end, breaks.
- **Appointment** (DB) — id, reference, doctor_id, service_id, start_at, end_at, blocked_until, patient_name, patient_phone, patient_email, notes, status, access_token_hash, reschedule_count, created_at.

### Adding a doctor or service

Add an entry to the sample data in `src/data/`, add translations for both locales, and (for doctors) a working-hours entry. Types will flag anything missing.

## Testing

```bash
bun run test
```

Covers: end-time calculation, slot generation, removal of booked slots, buffers, time zones/day boundaries, doctor & service filters, booking schema validation, status transitions, wizard state, step navigation, form errors, loading/success states and routing/layout behaviour. Concurrency was verified against the real database (two simultaneous requests → one success, one `SLOT_TAKEN`).

## Demo limitations / roadmap

- No admin panel, patient accounts, or schedule editing UI (schedules are sample data in code).
- No email/SMS confirmations or reminders.
- No edge-level rate limiting beyond lookup lockout.
- Not compliance-reviewed for handling real health data.

## License

MIT
