-- LifeApp — Phase 1 schema
-- Copy/paste this into Supabase Dashboard → SQL Editor → New Query → Run.

create extension if not exists "pgcrypto";

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  emoji text default '✅',
  color text default '#10b981',
  frequency_type text check (frequency_type in ('daily','weekly','custom')) default 'daily',
  frequency_days int[] default '{}',
  target_per_week int default 7,
  reminder_time time,
  archived boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid references public.habits on delete cascade not null,
  user_id uuid references auth.users not null,
  date date not null,
  completed boolean default true,
  created_at timestamptz default now(),
  unique (habit_id, date)
);

create index if not exists idx_habits_user on public.habits (user_id) where archived = false;
create index if not exists idx_habit_logs_user_date on public.habit_logs (user_id, date);
create index if not exists idx_habit_logs_habit_date on public.habit_logs (habit_id, date);

alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;

drop policy if exists "users own their habits" on public.habits;
drop policy if exists "users own their logs" on public.habit_logs;

create policy "users own their habits" on public.habits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users own their logs" on public.habit_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
