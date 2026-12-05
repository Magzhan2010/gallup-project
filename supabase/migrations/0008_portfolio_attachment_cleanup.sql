-- Record removed attachment paths in the same transaction as the portfolio change.
create table public.portfolio_attachment_cleanup (
  email text not null references public.members (email) on update cascade on delete cascade,
  file_path text not null,
  primary key (email, file_path)
);

alter table public.portfolio_attachment_cleanup enable row level security;
revoke all on public.portfolio_attachment_cleanup from anon, authenticated;
grant select, delete on public.portfolio_attachment_cleanup to authenticated;

create policy "portfolio cleanup: read own" on public.portfolio_attachment_cleanup
  for select to authenticated using (email = public.my_email());
create policy "portfolio cleanup: acknowledge own" on public.portfolio_attachment_cleanup
  for delete to authenticated using (email = public.my_email());

create function public.queue_portfolio_attachment_cleanup() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.file_path is not distinct from old.file_path then
    return null;
  end if;

  if old.file_path is not null
    and split_part(old.file_path, '/', 1) = old.email
    and exists (select 1 from public.members where email = old.email)
    and not exists (select 1 from public.portfolio_items where file_path = old.file_path)
  then
    insert into public.portfolio_attachment_cleanup (email, file_path)
    values (old.email, old.file_path)
    on conflict do nothing;
  end if;
  return null;
end;
$$;

revoke execute on function public.queue_portfolio_attachment_cleanup() from public, anon, authenticated;
create trigger portfolio_queue_attachment_cleanup
  after update of file_path or delete on public.portfolio_items
  for each row execute function public.queue_portfolio_attachment_cleanup();
