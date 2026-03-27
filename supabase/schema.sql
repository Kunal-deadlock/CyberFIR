-- CyberFIR production schema and RLS policies

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'citizen' check (role in ('citizen', 'authority', 'super_admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.cases (
  id uuid primary key default gen_random_uuid(),
  case_code text not null unique,
  reporter_id uuid references public.profiles(id),
  is_anonymous boolean not null default false,
  crime_type text not null,
  title text not null,
  description text not null,
  incident_date timestamptz,
  incident_location text,
  status text not null default 'submitted' check (status in ('submitted', 'triaged', 'under_investigation', 'needs_more_info', 'action_taken', 'closed', 'rejected')),
  priority text not null default 'low' check (priority in ('low', 'medium', 'high')),
  assigned_to uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.evidence_files (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  file_path text not null,
  file_name text not null,
  file_size bigint not null default 0,
  mime_type text not null,
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.case_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  event_type text not null,
  from_status text,
  to_status text,
  note text,
  actor_id uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  case_id uuid references public.cases(id) on delete cascade,
  channel text not null default 'in_app',
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_cases_status on public.cases(status);
create index if not exists idx_cases_crime_type on public.cases(crime_type);
create index if not exists idx_cases_reporter on public.cases(reporter_id);
create index if not exists idx_cases_created_at on public.cases(created_at desc);

alter table public.profiles enable row level security;
alter table public.cases enable row level security;
alter table public.evidence_files enable row level security;
alter table public.case_events enable row level security;
alter table public.notifications enable row level security;

create or replace function public.is_authority()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('authority', 'super_admin')
  );
$$;

drop policy if exists "profiles select own" on public.profiles;
create policy "profiles select own" on public.profiles
for select using (id = auth.uid() or public.is_authority());

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
for update using (id = auth.uid());

drop policy if exists "citizen insert own cases" on public.cases;
create policy "citizen insert own cases" on public.cases
for insert with check (reporter_id = auth.uid() or is_anonymous = true);

drop policy if exists "citizen view own or authority all cases" on public.cases;
create policy "citizen view own or authority all cases" on public.cases
for select using (reporter_id = auth.uid() or public.is_authority());

drop policy if exists "authority update all cases" on public.cases;
create policy "authority update all cases" on public.cases
for update using (public.is_authority());

drop policy if exists "view evidence by case access" on public.evidence_files;
create policy "view evidence by case access" on public.evidence_files
for select using (
  exists (
    select 1 from public.cases c
    where c.id = case_id and (c.reporter_id = auth.uid() or public.is_authority())
  )
);

drop policy if exists "insert evidence by case access" on public.evidence_files;
create policy "insert evidence by case access" on public.evidence_files
for insert with check (
  exists (
    select 1 from public.cases c
    where c.id = case_id and (c.reporter_id = auth.uid() or public.is_authority())
  )
);

drop policy if exists "view events by case access" on public.case_events;
create policy "view events by case access" on public.case_events
for select using (
  exists (
    select 1 from public.cases c
    where c.id = case_id and (c.reporter_id = auth.uid() or public.is_authority())
  )
);

drop policy if exists "insert events authority only" on public.case_events;
create policy "insert events authority only" on public.case_events
for insert with check (public.is_authority() or auth.uid() is not null);

drop policy if exists "notifications own only" on public.notifications;
create policy "notifications own only" on public.notifications
for select using (user_id = auth.uid() or public.is_authority());

drop trigger if exists touch_cases_updated_at on public.cases;
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger touch_cases_updated_at
before update on public.cases
for each row execute function public.touch_updated_at();
