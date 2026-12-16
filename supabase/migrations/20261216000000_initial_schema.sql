create table public.reports (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  public_payload jsonb not null
    check (
      pg_catalog.jsonb_typeof(public_payload) = 'object'
      and not (public_payload ?| array['email', 'company', 'role'])
    ),
  created_at timestamptz not null default pg_catalog.now()
);

create table public.leads (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  email text not null check (email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  company text,
  role text,
  spend_band text,
  consented_at timestamptz not null default pg_catalog.now(),
  created_at timestamptz not null default pg_catalog.now()
);

create index leads_report_id_idx on public.leads (report_id);
create index reports_created_at_idx on public.reports (created_at desc);

create table public.api_rate_limits (
  route text not null check (route ~ '^[a-z0-9_-]{1,50}$'),
  subject_hash text not null check (subject_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0),
  primary key (route, subject_hash, window_started_at)
);

create table public.daily_llm_usage (
  usage_date date primary key
    default (pg_catalog.timezone('UTC', pg_catalog.now()))::date,
  committed_usd numeric(10, 6) not null default 0
    check (committed_usd >= 0 and committed_usd <= 5.000000)
);

create table public.daily_llm_reservations (
  id uuid primary key,
  usage_date date not null references public.daily_llm_usage (usage_date),
  reserved_usd numeric(10, 6) not null check (reserved_usd > 0 and reserved_usd <= 5.000000),
  actual_usd numeric(10, 6) check (actual_usd >= 0 and actual_usd <= reserved_usd),
  settled_at timestamptz,
  created_at timestamptz not null default pg_catalog.now(),
  check ((actual_usd is null) = (settled_at is null))
);

create function public.consume_api_rate_limit(
  p_route text,
  p_subject_hash text,
  p_window_seconds integer,
  p_limit integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window_start timestamptz;
  v_count integer;
begin
  if p_route is null
    or p_route !~ '^[a-z0-9_-]{1,50}$'
    or p_subject_hash is null
    or p_subject_hash !~ '^[0-9a-f]{64}$'
    or p_window_seconds is null
    or p_window_seconds < 1
    or p_limit is null
    or p_limit < 1
  then
    return false;
  end if;

  v_window_start := pg_catalog.to_timestamp(
    pg_catalog.floor(
      extract(epoch from pg_catalog.clock_timestamp()) / p_window_seconds
    ) * p_window_seconds
  );

  insert into public.api_rate_limits (
    route,
    subject_hash,
    window_started_at,
    request_count
  )
  values (p_route, p_subject_hash, v_window_start, 1)
  on conflict (route, subject_hash, window_started_at)
  do update set request_count = public.api_rate_limits.request_count + 1
  where public.api_rate_limits.request_count < p_limit
  returning request_count into v_count;

  return found;
end;
$$;

create function public.reserve_daily_llm_spend(p_amount_usd numeric)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_usage_date date := (pg_catalog.timezone('UTC', pg_catalog.now()))::date;
  v_reservation_id uuid := pg_catalog.gen_random_uuid();
  v_committed_usd numeric(10, 6);
begin
  if p_amount_usd is null or p_amount_usd <= 0 or p_amount_usd > 5.000000 then
    return null;
  end if;

  insert into public.daily_llm_usage (usage_date, committed_usd)
  values (v_usage_date, p_amount_usd)
  on conflict (usage_date)
  do update set committed_usd =
    public.daily_llm_usage.committed_usd + excluded.committed_usd
  where public.daily_llm_usage.committed_usd + excluded.committed_usd <= 5.000000
  returning committed_usd into v_committed_usd;

  if not found then
    return null;
  end if;

  insert into public.daily_llm_reservations (id, usage_date, reserved_usd)
  values (v_reservation_id, v_usage_date, p_amount_usd);

  return v_reservation_id;
end;
$$;

create function public.settle_daily_llm_spend(
  p_reservation_id uuid,
  p_actual_usd numeric
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reservation public.daily_llm_reservations%rowtype;
begin
  if p_reservation_id is null or p_actual_usd is null or p_actual_usd < 0 then
    return false;
  end if;

  select *
  into v_reservation
  from public.daily_llm_reservations
  where id = p_reservation_id
  for update;

  if not found
    or v_reservation.settled_at is not null
    or p_actual_usd > v_reservation.reserved_usd
  then
    return false;
  end if;

  update public.daily_llm_usage
  set committed_usd = committed_usd - v_reservation.reserved_usd + p_actual_usd
  where usage_date = v_reservation.usage_date;

  update public.daily_llm_reservations
  set actual_usd = p_actual_usd,
      settled_at = pg_catalog.now()
  where id = p_reservation_id;

  return true;
end;
$$;

alter table public.reports enable row level security;
alter table public.leads enable row level security;
alter table public.api_rate_limits enable row level security;
alter table public.daily_llm_usage enable row level security;
alter table public.daily_llm_reservations enable row level security;

revoke all on table
  public.reports,
  public.leads,
  public.api_rate_limits,
  public.daily_llm_usage,
  public.daily_llm_reservations
from public, anon, authenticated;

grant all on table
  public.reports,
  public.leads,
  public.api_rate_limits,
  public.daily_llm_usage,
  public.daily_llm_reservations
to service_role;

revoke all on function public.consume_api_rate_limit(text, text, integer, integer)
  from public, anon, authenticated;
revoke all on function public.reserve_daily_llm_spend(numeric)
  from public, anon, authenticated;
revoke all on function public.settle_daily_llm_spend(uuid, numeric)
  from public, anon, authenticated;

grant execute on function public.consume_api_rate_limit(text, text, integer, integer)
  to service_role;
grant execute on function public.reserve_daily_llm_spend(numeric)
  to service_role;
grant execute on function public.settle_daily_llm_spend(uuid, numeric)
  to service_role;
