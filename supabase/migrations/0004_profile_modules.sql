-- DLS Compass — full student profile: roster link via profile email, position,
-- DLS indicators, portfolio, goals, university applications, mentor notes.

-- ---------------------------------------------------------------------------
-- The roster email is the one stored on the profile (can differ from the login
-- email, e.g. a staff login linked to their student record).
-- ---------------------------------------------------------------------------
create or replace function public.my_email() returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select email from public.profiles where id = (select auth.uid())),
    lower(coalesce((select auth.jwt()) ->> 'email', ''))
  )
$$;

alter table public.members
  add column position  text check (char_length(position) <= 80),
  add column dls_stats jsonb;

-- ---------------------------------------------------------------------------
-- Portfolio
-- ---------------------------------------------------------------------------
create table public.portfolio_items (
  id          uuid primary key default gen_random_uuid(),
  email       text not null references public.members (email) on update cascade on delete cascade,
  kind        text not null check (kind in ('olympiad', 'project', 'certificate', 'volunteering', 'award', 'internship', 'sport', 'other')),
  title       text not null check (char_length(title) between 1 and 160),
  org         text check (char_length(org) <= 160),
  happened_on date,
  description text check (char_length(description) <= 2000),
  url         text check (url is null or url ~ '^https?://'),
  file_path   text,
  verified    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index portfolio_email_idx on public.portfolio_items (email, happened_on desc);
create trigger portfolio_touch before update on public.portfolio_items
  for each row execute function public.touch_updated_at();

-- Only teachers/admins can mark an item as verified.
create function public.guard_portfolio() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not public.is_staff() then
    if tg_op = 'INSERT' then new.verified := false; else new.verified := old.verified; end if;
  end if;
  return new;
end $$;
create trigger portfolio_guard before insert or update on public.portfolio_items
  for each row execute function public.guard_portfolio();

-- ---------------------------------------------------------------------------
-- Goals with steps
-- ---------------------------------------------------------------------------
create table public.goals (
  id          uuid primary key default gen_random_uuid(),
  email       text not null references public.members (email) on update cascade on delete cascade,
  title       text not null check (char_length(title) between 1 and 160),
  area        text not null default 'personal' check (area in ('academic', 'career', 'personal', 'leadership', 'sport', 'reading')),
  due_on      date,
  status      text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  steps       jsonb not null default '[]' check (jsonb_typeof(steps) = 'array'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index goals_email_idx on public.goals (email);
create trigger goals_touch before update on public.goals
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- University applications
-- ---------------------------------------------------------------------------
create table public.applications (
  id          uuid primary key default gen_random_uuid(),
  email       text not null references public.members (email) on update cascade on delete cascade,
  university  text not null check (char_length(university) between 1 and 160),
  country     text check (char_length(country) <= 80),
  program     text check (char_length(program) <= 160),
  deadline    date,
  status      text not null default 'planning' check (status in ('planning', 'preparing', 'submitted', 'accepted', 'waitlist', 'rejected')),
  checklist   jsonb not null default '[]' check (jsonb_typeof(checklist) = 'array'),
  notes       text check (char_length(notes) <= 2000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index applications_email_idx on public.applications (email, deadline);
create trigger applications_touch before update on public.applications
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Mentor notes (visible to the student and staff; written by staff)
-- ---------------------------------------------------------------------------
create table public.mentor_notes (
  id          uuid primary key default gen_random_uuid(),
  email       text not null references public.members (email) on update cascade on delete cascade,
  author_id   uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  author_name text not null default '',
  kind        text not null default 'note' check (kind in ('note', 'meeting', 'recommendation')),
  body        text not null check (char_length(body) between 1 and 4000),
  created_at  timestamptz not null default now()
);
create index mentor_notes_email_idx on public.mentor_notes (email, created_at desc);

-- ---------------------------------------------------------------------------
-- RLS — own rows for students; staff of the school read everything
-- ---------------------------------------------------------------------------
create function public.can_read_student(p_email text) returns boolean
language sql stable security definer set search_path = '' as $$
  select p_email = public.my_email() or (public.is_staff() and public.member_in_my_school(p_email))
$$;
revoke execute on function public.can_read_student(text) from anon, public;
grant execute on function public.can_read_student(text) to authenticated;

alter table public.portfolio_items enable row level security;
alter table public.goals           enable row level security;
alter table public.applications    enable row level security;
alter table public.mentor_notes    enable row level security;

create policy "portfolio: read" on public.portfolio_items for select to authenticated using (public.can_read_student(email));
create policy "portfolio: insert own" on public.portfolio_items for insert to authenticated with check (email = public.my_email());
create policy "portfolio: update own or staff" on public.portfolio_items for update to authenticated
  using (email = public.my_email() or (public.is_staff() and public.member_in_my_school(email)))
  with check (email = public.my_email() or (public.is_staff() and public.member_in_my_school(email)));
create policy "portfolio: delete own" on public.portfolio_items for delete to authenticated using (email = public.my_email());

create policy "goals: read" on public.goals for select to authenticated using (public.can_read_student(email));
create policy "goals: insert own" on public.goals for insert to authenticated with check (email = public.my_email());
create policy "goals: update own" on public.goals for update to authenticated using (email = public.my_email()) with check (email = public.my_email());
create policy "goals: delete own" on public.goals for delete to authenticated using (email = public.my_email());

create policy "applications: read" on public.applications for select to authenticated using (public.can_read_student(email));
create policy "applications: insert own" on public.applications for insert to authenticated with check (email = public.my_email());
create policy "applications: update own" on public.applications for update to authenticated using (email = public.my_email()) with check (email = public.my_email());
create policy "applications: delete own" on public.applications for delete to authenticated using (email = public.my_email());

create policy "notes: read" on public.mentor_notes for select to authenticated using (public.can_read_student(email));
create policy "notes: staff insert" on public.mentor_notes for insert to authenticated
  with check (public.is_staff() and public.member_in_my_school(email) and author_id = (select auth.uid()));
create policy "notes: author delete" on public.mentor_notes for delete to authenticated using (author_id = (select auth.uid()));

revoke all on public.portfolio_items, public.goals, public.applications, public.mentor_notes from anon, authenticated;
grant select, insert, update, delete on public.portfolio_items, public.goals, public.applications to authenticated;
grant select, insert, delete on public.mentor_notes to authenticated;

-- ---------------------------------------------------------------------------
-- Storage for portfolio files: portfolio/<email>/<file>
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "portfolio files: read" on storage.objects for select to authenticated
  using (bucket_id = 'portfolio' and public.can_read_student((storage.foldername(name))[1]));
create policy "portfolio files: insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'portfolio' and (storage.foldername(name))[1] = public.my_email());
create policy "portfolio files: update own" on storage.objects for update to authenticated
  using (bucket_id = 'portfolio' and (storage.foldername(name))[1] = public.my_email());
create policy "portfolio files: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'portfolio' and (storage.foldername(name))[1] = public.my_email());

-- ---------------------------------------------------------------------------
-- Data fixes
-- ---------------------------------------------------------------------------
-- Zhenis Magzhan: student of grade 10 and the school's Career Developer.
-- Login stays magzhan.zhenis@dls.edu; the profile links to the school record.
update public.profiles set email = 'magzhan.zhenis@dls.edu.kz' where email = 'magzhan.zhenis@dls.edu';
update public.members
   set email = 'magzhan.zhenis@dls.edu.kz', position = 'Career Developer', grade = '10', mentor = 'Bekzhan agay'
 where email = 'magzhan.zhenis@dls.edu';

-- The test student had a placeholder mentor.
update public.members set mentor = null where email = 'test.student@dls.edu';
