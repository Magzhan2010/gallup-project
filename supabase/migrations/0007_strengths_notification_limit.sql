-- One notification per account per minute, shared across server instances.
create table public.strengths_notification_limits (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reserved_at timestamptz not null
);

alter table public.strengths_notification_limits enable row level security;
revoke all on public.strengths_notification_limits from anon, authenticated;

create function public.reserve_strengths_notification() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := auth.uid();
begin
  if caller is null or not exists (select 1 from public.profiles where id = caller) then
    return false;
  end if;

  insert into public.strengths_notification_limits as limits (user_id, reserved_at)
  values (caller, now())
  on conflict (user_id) do update set reserved_at = excluded.reserved_at
  where limits.reserved_at <= excluded.reserved_at - interval '1 minute';

  return found;
end;
$$;

revoke execute on function public.reserve_strengths_notification() from public, anon;
grant execute on function public.reserve_strengths_notification() to authenticated;
