-- DLS Compass — sync with the DLS Student Data API, official Gallup reports, file storage.

-- ---------------------------------------------------------------------------
-- Extra roster fields coming from the school sheet
-- ---------------------------------------------------------------------------
alter table public.members
  add column dls_id        text unique,
  add column mentor        text,
  add column english_level text,
  add column photo_path    text,
  add column synced_at     timestamptz;

-- MBTI: title ("Architect") and link to the report file, if any
alter table public.mbti_results
  add column title    text,
  add column file_url text;

-- ---------------------------------------------------------------------------
-- Official Gallup (CliftonStrengths) reports
--   dls_url   — report link from the school sheet (written by admin sync only)
--   top5/all34, report_url, file_path — submitted by the student
-- ---------------------------------------------------------------------------
create table public.gallup_reports (
  email       text primary key references public.members (email) on update cascade on delete cascade,
  top5        text[] check (top5 is null or array_length(top5, 1) = 5),
  report_url  text check (report_url is null or report_url ~ '^https?://'),
  file_path   text,
  dls_url     text check (dls_url is null or dls_url ~ '^https?://'),
  updated_at  timestamptz not null default now()
);
create trigger gallup_reports_touch before update on public.gallup_reports
  for each row execute function public.touch_updated_at();

-- Only admins may set dls_url; students edit everything else on their own row.
create function public.guard_gallup_reports() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not public.is_admin() then
    if tg_op = 'INSERT' then
      new.dls_url := null;
    else
      new.dls_url := old.dls_url;
    end if;
  end if;
  return new;
end $$;
create trigger gallup_reports_guard before insert or update on public.gallup_reports
  for each row execute function public.guard_gallup_reports();

alter table public.gallup_reports enable row level security;

create policy "gallup: read own or staff" on public.gallup_reports
  for select to authenticated
  using (email = public.my_email() or (public.is_staff() and public.member_in_my_school(email)));
create policy "gallup: insert own or admin" on public.gallup_reports
  for insert to authenticated
  with check (email = public.my_email() or (public.is_admin() and public.member_in_my_school(email)));
create policy "gallup: update own or admin" on public.gallup_reports
  for update to authenticated
  using (email = public.my_email() or (public.is_admin() and public.member_in_my_school(email)))
  with check (email = public.my_email() or (public.is_admin() and public.member_in_my_school(email)));

revoke all on public.gallup_reports from anon, authenticated;
grant select, insert, update on public.gallup_reports to authenticated;

-- Carry over top-5 already sent from the test page
insert into public.gallup_reports (email, top5)
select p.email, o.top5
  from public.official_strengths o
  join public.profiles p on p.id = o.user_id
  join public.members m on m.email = p.email
on conflict (email) do nothing;

-- ---------------------------------------------------------------------------
-- Storage: private buckets
--   photos/<email>.jpg            — written by admin sync
--   gallup-reports/<email>/<file> — uploaded by the student (PDF/image, ≤ 10 MB)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('photos', 'photos', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('gallup-reports', 'gallup-reports', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "photos: read own or staff" on storage.objects
  for select to authenticated
  using (bucket_id = 'photos' and (name = public.my_email() || '.jpg' or public.is_staff()));
create policy "photos: admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'photos' and public.is_admin());
create policy "photos: admin update" on storage.objects
  for update to authenticated using (bucket_id = 'photos' and public.is_admin());
create policy "photos: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'photos' and public.is_admin());

create policy "gallup files: read own or staff" on storage.objects
  for select to authenticated
  using (bucket_id = 'gallup-reports' and ((storage.foldername(name))[1] = public.my_email() or public.is_staff()));
create policy "gallup files: insert own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'gallup-reports' and (storage.foldername(name))[1] = public.my_email());
create policy "gallup files: update own" on storage.objects
  for update to authenticated
  using (bucket_id = 'gallup-reports' and (storage.foldername(name))[1] = public.my_email());
create policy "gallup files: delete own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'gallup-reports' and (storage.foldername(name))[1] = public.my_email());
