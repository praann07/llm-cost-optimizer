alter table public.leads
  add column intent text not null default 'report'
  check (intent in ('report', 'price_alert', 'meterline_review'));
