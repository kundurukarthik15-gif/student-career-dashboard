-- Student Career Exploration Dashboard schema (Supabase PostgreSQL)

create table if not exists public.students (
  id bigint generated always as identity primary key,
  name text not null,
  class_level text not null check (class_level in ('XI', 'XII')),
  stream text not null check (stream in ('Science PCM', 'Science PCB', 'Commerce', 'Arts/Humanities')),
  interests text[] not null default '{}' check (cardinality(interests) >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for backend filtering, array interest queries, and default ordering
create index if not exists students_class_level_idx
  on public.students (class_level);

create index if not exists students_stream_idx
  on public.students (stream);

create index if not exists students_interests_gin_idx
  on public.students using gin (interests);

create index if not exists students_created_at_idx
  on public.students (created_at desc);

-- Automatically keep updated_at current on row updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists students_set_updated_at on public.students;

create trigger students_set_updated_at
  before update on public.students
  for each row
  execute function public.set_updated_at();

-- Enable Row Level Security; Express connects server-side with DB credentials
-- so direct public Data API access remains locked down by default.
alter table public.students enable row level security;
