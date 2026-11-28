-- Bunny Day database setup.
-- Paste all of this into Supabase: SQL Editor -> New query -> Run.

create table if not exists public.bunny_progress (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Signed-in people may use the table (the policies below still limit them to their own row).
grant select, insert, update on public.bunny_progress to authenticated;

-- Each person can only read and change their own row.
alter table public.bunny_progress enable row level security;

drop policy if exists "read own progress"   on public.bunny_progress;
drop policy if exists "insert own progress" on public.bunny_progress;
drop policy if exists "update own progress" on public.bunny_progress;

create policy "read own progress" on public.bunny_progress
  for select using (auth.uid() = user_id);

create policy "insert own progress" on public.bunny_progress
  for insert with check (auth.uid() = user_id);

create policy "update own progress" on public.bunny_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
