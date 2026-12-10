-- Run this once in Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor -> New Query)
create table if not exists public.ronuk_docs (
  collection text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

create index if not exists idx_ronuk_docs_collection on public.ronuk_docs (collection);

alter table public.ronuk_docs disable row level security;
grant all on table public.ronuk_docs to anon, authenticated, service_role;
