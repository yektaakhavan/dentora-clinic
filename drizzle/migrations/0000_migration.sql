-- Appointments for the DENTORA booking system.
-- Catalog data (doctors, services, working hours) lives in versioned app code;
-- this table is the single source of truth for reservations.

create extension if not exists btree_gist with schema extensions;

create type public.appointment_status as enum ('pending', 'confirmed', 'cancelled', 'completed');

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  doctor_id text not null,
  service_id text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  -- end_at + cleanup buffer; this is the range the chair is actually occupied
  blocked_until timestamptz not null,
  status public.appointment_status not null default 'confirmed',
  patient_name text not null,
  patient_phone text not null,
  patient_email text,
  notes text,
  locale text not null default 'en',
  access_token_hash text not null,
  failed_verifications integer not null default 0,
  locked_until timestamptz,
  cancelled_at timestamptz,
  reschedule_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_time_order check (end_at > start_at and blocked_until >= end_at),
  constraint appointments_locale_check check (locale in ('en', 'fa')),
  constraint appointments_name_len check (char_length(patient_name) between 2 and 80),
  constraint appointments_phone_len check (char_length(patient_phone) between 7 and 20),
  constraint appointments_email_len check (patient_email is null or char_length(patient_email) <= 254),
  constraint appointments_notes_len check (notes is null or char_length(notes) <= 500),
  -- A doctor can never hold two active appointments whose occupied ranges overlap.
  constraint appointments_doctor_no_overlap exclude using gist (
    doctor_id with =,
    tstzrange(start_at, blocked_until, '[)') with &&
  ) where (status in ('pending', 'confirmed')),
  -- The same phone number cannot hold two overlapping active appointments (double submits, duplicates).
  constraint appointments_patient_no_overlap exclude using gist (
    patient_phone with =,
    tstzrange(start_at, end_at, '[)') with &&
  ) where (status in ('pending', 'confirmed'))
);

-- Only trusted server code (service role) reaches this table. Browsers never query it directly.
revoke all on public.appointments from anon, authenticated;
grant all on public.appointments to service_role;

alter table public.appointments enable row level security;
-- Intentionally no policies for anon/authenticated: all reads/writes go through validated server functions.

create index appointments_doctor_start_idx on public.appointments (doctor_id, start_at);
create index appointments_start_idx on public.appointments (start_at);

create or replace function public.appointments_before_update()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    if not (
      (old.status = 'pending' and new.status in ('confirmed', 'cancelled')) or
      (old.status = 'confirmed' and new.status in ('cancelled', 'completed'))
    ) then
      raise exception 'invalid status transition % -> %', old.status, new.status
        using errcode = 'check_violation';
    end if;
    if new.status = 'cancelled' then
      new.cancelled_at := now();
    end if;
  end if;
  return new;
end;
$$;

create trigger appointments_before_update
before update on public.appointments
for each row execute function public.appointments_before_update();
