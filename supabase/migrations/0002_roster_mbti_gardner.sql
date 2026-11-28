-- DLS Compass — roles admin / teacher / student, school roster, MBTI & Gardner results.
--
-- members  — the school roster, keyed by email. A row can exist before the person has
--            an account: when the account is created, the profile picks up name, grade
--            and role from here automatically.
-- mbti_results / gardner_results — results the school already has (imported by admin).

-- ---------------------------------------------------------------------------
-- Roles: mentor → teacher
-- ---------------------------------------------------------------------------
alter type public.user_role rename value 'mentor' to 'teacher';

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
     where id = (select auth.uid()) and role in ('teacher', 'admin')
  )
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'
  )
$$;

create function public.my_email() returns text
language sql stable set search_path = '' as $$
  select lower(coalesce((select auth.jwt()) ->> 'email', ''))
$$;

create function public.default_school() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.schools where slug = 'dls'
$$;

-- ---------------------------------------------------------------------------
-- Profiles get the account email (for linking with the roster)
-- ---------------------------------------------------------------------------
alter table public.profiles add column email text;
update public.profiles p set email = lower(u.email) from auth.users u where u.id = p.id;
create unique index profiles_email_idx on public.profiles (email);

-- ---------------------------------------------------------------------------
-- Roster
-- ---------------------------------------------------------------------------
create table public.members (
  email       text primary key check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  school_id   uuid not null default public.default_school() references public.schools (id),
  full_name   text not null default '' check (char_length(full_name) <= 120),
  grade       text check (char_length(grade) <= 20),
  role        public.user_role not null default 'student',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index members_school_idx on public.members (school_id);
create trigger members_touch before update on public.members
  for each row execute function public.touch_updated_at();

-- Keep the profile in sync with the roster (name, grade, role, school).
create function public.sync_profile_from_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles
     set full_name = new.full_name, grade = new.grade, role = new.role, school_id = new.school_id
   where email = new.email;
  return new;
end $$;

create trigger members_sync after insert or update on public.members
  for each row execute function public.sync_profile_from_member();

-- New accounts: take details from the roster when the email is known.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  m public.members;
  v_school uuid;
begin
  select * into m from public.members where email = lower(new.email);
  if found then
    insert into public.profiles (id, school_id, full_name, grade, role, email)
    values (new.id, m.school_id, m.full_name, m.grade, m.role, lower(new.email));
    return new;
  end if;

  select id into v_school from public.schools
   where slug = coalesce(new.raw_user_meta_data ->> 'school', 'dls');
  insert into public.profiles (id, school_id, full_name, grade, email)
  values (
    new.id,
    coalesce(v_school, public.default_school()),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'grade',
    lower(new.email)
  );
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- MBTI
-- ---------------------------------------------------------------------------
create table public.mbti_results (
  email       text primary key references public.members (email) on update cascade on delete cascade,
  type        text not null check (type ~ '^[EI][SN][TF][JP](-[AT])?$'),
  scores      jsonb,
  taken_on    date,
  updated_at  timestamptz not null default now()
);
create trigger mbti_touch before update on public.mbti_results
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Gardner — multiple intelligences, scores 0..100 per intelligence
-- ---------------------------------------------------------------------------
create table public.gardner_results (
  email       text primary key references public.members (email) on update cascade on delete cascade,
  scores      jsonb not null check (jsonb_typeof(scores) = 'object'),
  taken_on    date,
  updated_at  timestamptz not null default now()
);
create trigger gardner_touch before update on public.gardner_results
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.members         enable row level security;
alter table public.mbti_results    enable row level security;
alter table public.gardner_results enable row level security;

create function public.member_in_my_school(p_email text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members m where m.email = p_email and m.school_id = public.my_school())
$$;

-- members: read own row or staff of the school; only admins write
create policy "members: read own or staff" on public.members
  for select to authenticated
  using (email = public.my_email() or (public.is_staff() and school_id = public.my_school()));
create policy "members: admin insert" on public.members
  for insert to authenticated with check (public.is_admin() and school_id = public.my_school());
create policy "members: admin update" on public.members
  for update to authenticated
  using (public.is_admin() and school_id = public.my_school())
  with check (school_id = public.my_school());
create policy "members: admin delete" on public.members
  for delete to authenticated using (public.is_admin() and school_id = public.my_school());

-- results: read own or staff of the school; only admins write
create policy "mbti: read own or staff" on public.mbti_results
  for select to authenticated
  using (email = public.my_email() or (public.is_staff() and public.member_in_my_school(email)));
create policy "mbti: admin write" on public.mbti_results
  for all to authenticated
  using (public.is_admin() and public.member_in_my_school(email))
  with check (public.is_admin() and public.member_in_my_school(email));

create policy "gardner: read own or staff" on public.gardner_results
  for select to authenticated
  using (email = public.my_email() or (public.is_staff() and public.member_in_my_school(email)));
create policy "gardner: admin write" on public.gardner_results
  for all to authenticated
  using (public.is_admin() and public.member_in_my_school(email))
  with check (public.is_admin() and public.member_in_my_school(email));

-- ---------------------------------------------------------------------------
-- Privileges
-- ---------------------------------------------------------------------------
revoke all on public.members, public.mbti_results, public.gardner_results from anon, authenticated;
grant select, insert, update, delete on public.members, public.mbti_results, public.gardner_results to authenticated;

revoke execute on function public.is_admin(), public.default_school(), public.member_in_my_school(text) from anon, public;
grant execute on function public.default_school() to authenticated;
grant execute on function public.is_admin(), public.member_in_my_school(text), public.my_email() to authenticated;
revoke execute on function public.sync_profile_from_member() from anon, authenticated;

-- ---------------------------------------------------------------------------
-- First administrator
-- ---------------------------------------------------------------------------
insert into public.members (email, full_name, role)
values ('magzhan.zhenis@dls.edu', 'Zhenis Magzhan', 'admin');
