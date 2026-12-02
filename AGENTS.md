
## Architecture rules
- All pages live under `src/routes/$locale.*`; every user-facing string comes from `src/lib/i18n/messages` (fa is typed against en) — keeps EN/FA in lockstep.
- Scheduling logic is pure in `src/lib/booking/*` and shared by UI, server and tests — never duplicate slot math in components.
- The `appointments` table is accessed only from `booking.server.ts` with the service role after Zod validation; no RLS policies for anon/authenticated — browsers must never touch patient rows.
- Overlap prevention relies on the DB exclusion constraint; keep `blocked_until` = end + doctor buffer when writing rows.
- UI talks to the backend only through the `BookingApi` interface (`features/booking/api.ts`) so tests and future backends can swap it.
- Calendar system (Gregorian/Jalali) is a separate preference from UI language; dates are exchanged as Gregorian ISO strings.
- Never put personal data in URLs or localStorage; only the random booking access token may sit in sessionStorage.
