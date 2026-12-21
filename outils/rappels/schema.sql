-- Lisons Ensemble · abonnements aux relances (iPhone et navigateurs).
-- À exécuter une seule fois dans Supabase, projet « mon-assistant » : SQL Editor > New query > coller > Run.
create table if not exists public.le_push_subs (
  endpoint   text primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  sub        jsonb not null,
  settings   jsonb not null default '{}'::jsonb,
  tz         text not null default 'Africa/Lome',
  updated_at timestamptz not null default now()
);
alter table public.le_push_subs enable row level security;
drop policy if exists le_push_subs_own on public.le_push_subs;
create policy le_push_subs_own on public.le_push_subs
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create index if not exists le_push_subs_user on public.le_push_subs(user_id);
