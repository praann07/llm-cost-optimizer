alter table public.reports
  add column public_id text;

update public.reports
set public_id =
  pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', '') ||
  pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', '')
where public_id is null;

alter table public.reports
  alter column public_id set not null;

alter table public.reports
  add constraint reports_public_id_format
  check (public_id ~ '^[0-9a-f]{64}$');

alter table public.reports
  add constraint reports_public_id_key unique (public_id);
