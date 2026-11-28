-- DLS Compass — initial schema
-- Roles: student (default), mentor (career developer / curator), admin.
-- Every table has Row Level Security: a student sees only their own data,
-- mentors and admins see everyone in their school.

-- ---------------------------------------------------------------------------
-- Schools (multi-school ready; DLS is the first one)
-- ---------------------------------------------------------------------------
create table public.schools (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  name        text not null,
  created_at  timestamptz not null default now()
);

insert into public.schools (slug, name) values ('dls', 'Divergents Leadership School');

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('student', 'mentor', 'admin');

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  school_id   uuid not null references public.schools (id),
  full_name   text not null default '' check (char_length(full_name) <= 120),
  grade       text check (char_length(grade) <= 20),
  role        public.user_role not null default 'student',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index profiles_school_idx on public.profiles (school_id);

-- Create a profile automatically when an account is created.
-- full_name / grade / school slug can be passed in user metadata.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_school uuid;
begin
  select id into v_school from public.schools
   where slug = coalesce(new.raw_user_meta_data ->> 'school', 'dls');
  if v_school is null then
    select id into v_school from public.schools where slug = 'dls';
  end if;

  insert into public.profiles (id, school_id, full_name, grade)
  values (
    new.id,
    v_school,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'grade'
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helpers used by policies (security definer avoids recursive RLS on profiles)
create function public.my_school() returns uuid
language sql stable security definer set search_path = '' as $$
  select school_id from public.profiles where id = (select auth.uid())
$$;

create function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
     where id = (select auth.uid()) and role in ('mentor', 'admin')
  )
$$;

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Strengths test attempts
-- ---------------------------------------------------------------------------
create table public.strengths_attempts (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  engine_version  smallint not null,
  answers         smallint[] not null check (array_length(answers, 1) = 200),
  answered_count  smallint not null check (answered_count between 0 and 200),
  ranking         text[] not null check (array_length(ranking, 1) = 34),
  scores          jsonb not null,
  created_at      timestamptz not null default now()
);

create index strengths_attempts_user_idx on public.strengths_attempts (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Official CliftonStrengths top-5 a student reports (used to improve the test)
-- ---------------------------------------------------------------------------
create table public.official_strengths (
  user_id     uuid primary key references public.profiles (id) on delete cascade,
  top5        text[] not null check (array_length(top5, 1) = 5),
  taken       text,
  confidence  text,
  updated_at  timestamptz not null default now()
);

create trigger official_strengths_touch before update on public.official_strengths
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.schools            enable row level security;
alter table public.profiles           enable row level security;
alter table public.strengths_attempts enable row level security;
alter table public.official_strengths enable row level security;

-- schools: any signed-in user can read
create policy "schools: read" on public.schools
  for select to authenticated using (true);

-- profiles: self, or staff of the same school
create policy "profiles: read own or staff" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (public.is_staff() and school_id = public.my_school()));

create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "profiles: staff update school" on public.profiles
  for update to authenticated
  using (public.is_staff() and school_id = public.my_school())
  with check (school_id = public.my_school());

-- ---------------------------------------------------------------------------
-- Table privileges (the project does NOT auto-grant API access to new tables).
-- anon gets nothing; authenticated gets only what the policies above need.
-- ---------------------------------------------------------------------------
revoke all on public.schools, public.profiles, public.strengths_attempts, public.official_strengths from anon, authenticated;

grant select on public.schools to authenticated;
grant select on public.profiles to authenticated;
-- Students may only change their name and grade — never role or school.
grant update (full_name, grade) on public.profiles to authenticated;
grant select, insert on public.strengths_attempts to authenticated;
grant select, insert, update on public.official_strengths to authenticated;

revoke execute on function public.my_school(), public.is_staff() from anon, public;
revoke execute on function public.handle_new_user() from anon, authenticated;
grant execute on function public.my_school(), public.is_staff() to authenticated;

-- attempts: insert own, read own or staff of same school; no update/delete
create policy "attempts: insert own" on public.strengths_attempts
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "attempts: read own or staff" on public.strengths_attempts
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (public.is_staff() and exists (
      select 1 from public.profiles p where p.id = user_id and p.school_id = public.my_school()
    ))
  );

-- official top-5: owner writes, staff reads
create policy "official: read own or staff" on public.official_strengths
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (public.is_staff() and exists (
      select 1 from public.profiles p where p.id = user_id and p.school_id = public.my_school()
    ))
  );

create policy "official: insert own" on public.official_strengths
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "official: update own" on public.official_strengths
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
