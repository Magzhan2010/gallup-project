-- 0005: articles (knowledge base with moderation) and the opportunities board.

-- ---------------------------------------------------------------------------
-- Articles
-- ---------------------------------------------------------------------------
create table public.articles (
  id           uuid primary key default gen_random_uuid(),
  school_id    uuid not null default public.my_school() references public.schools (id) on delete cascade,
  author_id    uuid default auth.uid() references public.profiles (id) on delete set null,
  author_name  text not null default '' check (char_length(author_name) <= 120),
  title        text not null check (char_length(title) between 3 and 160),
  summary      text not null default '' check (char_length(summary) <= 300),
  body         text not null default '' check (char_length(body) <= 40000),
  category     text not null default 'career' check (category in ('career', 'universities', 'tests', 'skills', 'stories', 'school')),
  status       text not null default 'draft' check (status in ('draft', 'pending', 'published', 'rejected')),
  review_note  text check (char_length(review_note) <= 1000),
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index articles_feed_idx on public.articles (school_id, status, published_at desc);
create index articles_author_idx on public.articles (author_id);
create trigger articles_touch before update on public.articles
  for each row execute function public.touch_updated_at();

-- Students can't publish on their own: "published" becomes "pending",
-- and editing a published article sends it back to review.
-- Rows written without a user (SQL editor, seeds) are trusted.
create function public.guard_article() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select auth.uid()) is not null and not public.is_staff() then
    if tg_op = 'INSERT' then
      new.author_id := (select auth.uid());
      new.review_note := null;
    else
      new.author_id := old.author_id;
      new.review_note := old.review_note;
      if new.title is distinct from old.title or new.body is distinct from old.body or new.summary is distinct from old.summary then
        if old.status in ('published', 'rejected') and new.status = old.status then new.status := 'pending'; end if;
      end if;
    end if;
    if new.status = 'published' and (tg_op = 'INSERT' or old.status <> 'published') then new.status := 'pending'; end if;
  end if;
  new.school_id := coalesce(case when tg_op = 'UPDATE' then old.school_id end, new.school_id);
  if new.status = 'published' and new.published_at is null then new.published_at := now(); end if;
  if new.status <> 'published' then new.published_at := null; end if;
  return new;
end $$;
create trigger articles_guard before insert or update on public.articles
  for each row execute function public.guard_article();

create table public.article_likes (
  article_id uuid not null references public.articles (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (article_id, user_id)
);

alter table public.articles      enable row level security;
alter table public.article_likes enable row level security;

create policy "articles: read" on public.articles for select to authenticated
  using (school_id = public.my_school() and (status = 'published' or author_id = (select auth.uid()) or public.is_staff()));
create policy "articles: insert" on public.articles for insert to authenticated
  with check (school_id = public.my_school() and author_id = (select auth.uid()));
create policy "articles: update" on public.articles for update to authenticated
  using (school_id = public.my_school() and (author_id = (select auth.uid()) or public.is_staff()))
  with check (school_id = public.my_school());
create policy "articles: delete" on public.articles for delete to authenticated
  using (school_id = public.my_school() and (author_id = (select auth.uid()) or public.is_admin()));

create policy "likes: read" on public.article_likes for select to authenticated
  using (exists (select 1 from public.articles a where a.id = article_id));
create policy "likes: add own" on public.article_likes for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.articles a where a.id = article_id and a.status = 'published'));
create policy "likes: remove own" on public.article_likes for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.articles, public.article_likes from anon, authenticated;
grant select, insert, update, delete on public.articles to authenticated;
grant select, insert, delete on public.article_likes to authenticated;

-- ---------------------------------------------------------------------------
-- Opportunities board (olympiads, summer schools, internships, …)
-- ---------------------------------------------------------------------------
create table public.opportunities (
  id          uuid primary key default gen_random_uuid(),
  school_id   uuid not null default public.my_school() references public.schools (id) on delete cascade,
  created_by  uuid default auth.uid() references public.profiles (id) on delete set null,
  title       text not null check (char_length(title) between 3 and 160),
  kind        text not null default 'olympiad' check (kind in ('olympiad', 'summer_school', 'internship', 'competition', 'scholarship', 'volunteering', 'course', 'event')),
  org         text check (char_length(org) <= 160),
  url         text check (url is null or url ~ '^https?://'),
  deadline    date,
  starts_on   date,
  format      text not null default 'offline' check (format in ('online', 'offline', 'hybrid')),
  location    text check (char_length(location) <= 120),
  grades      text check (char_length(grades) <= 20),
  fields      text[] not null default '{}',
  description text check (char_length(description) <= 4000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index opportunities_school_idx on public.opportunities (school_id, deadline);
create trigger opportunities_touch before update on public.opportunities
  for each row execute function public.touch_updated_at();

create table public.opportunity_saves (
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  user_id        uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  status         text not null default 'saved' check (status in ('saved', 'applied', 'done')),
  created_at     timestamptz not null default now(),
  primary key (opportunity_id, user_id)
);

alter table public.opportunities     enable row level security;
alter table public.opportunity_saves enable row level security;

create policy "opps: read" on public.opportunities for select to authenticated
  using (school_id = public.my_school());
create policy "opps: staff insert" on public.opportunities for insert to authenticated
  with check (public.is_staff() and school_id = public.my_school());
create policy "opps: staff update" on public.opportunities for update to authenticated
  using (public.is_staff() and school_id = public.my_school())
  with check (public.is_staff() and school_id = public.my_school());
create policy "opps: staff delete" on public.opportunities for delete to authenticated
  using (public.is_staff() and school_id = public.my_school());

create policy "saves: read own or staff" on public.opportunity_saves for select to authenticated
  using (user_id = (select auth.uid()) or (public.is_staff() and exists (select 1 from public.opportunities o where o.id = opportunity_id)));
create policy "saves: insert own" on public.opportunity_saves for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (select 1 from public.opportunities o where o.id = opportunity_id));
create policy "saves: update own" on public.opportunity_saves for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "saves: delete own" on public.opportunity_saves for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.opportunities, public.opportunity_saves from anon, authenticated;
grant select, insert, update, delete on public.opportunities, public.opportunity_saves to authenticated;
