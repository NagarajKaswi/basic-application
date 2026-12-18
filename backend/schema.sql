-- Run this in Supabase: SQL Editor -> New query
create table if not exists public.submissions (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null check (char_length(full_name) between 2 and 100),
  email      text not null,
  phone      text,
  message    text not null check (char_length(message) between 1 and 1000),
  created_at timestamptz not null default now()
);

-- Lock the table down. The backend uses the service-role key, which bypasses RLS,
-- so no public policies are needed and the browser can never read/write directly.
alter table public.submissions enable row level security;
