-- Run this in the Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.hymns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  lyrics text not null,
  created_at timestamptz not null default now()
);

alter table public.hymns enable row level security;

-- Everyone can read hymn titles and lyrics without signing in.
create policy "Public can read hymns"
on public.hymns for select
to anon, authenticated
using (true);

-- Only the single admin account, marked with app_metadata.role='admin',
-- can add, edit, or delete hymns. Do NOT use user_metadata for this role.
create policy "Only admin can insert hymns"
on public.hymns for insert
to authenticated
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Only admin can update hymns"
on public.hymns for update
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Only admin can delete hymns"
on public.hymns for delete
to authenticated
using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- No public write policies are created.
