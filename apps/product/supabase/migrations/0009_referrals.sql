begin;

create table public.playground_invite_codes (
  owner uuid primary key references public.playground_accounts on delete cascade,
  code uuid not null unique default gen_random_uuid()
);
create table public.playground_referrals (
  referee uuid primary key references public.playground_accounts on delete cascade,
  referrer uuid not null references public.playground_accounts on delete cascade,
  signed_up_at timestamptz not null default now(),
  check (referrer <> referee)
);
create index playground_referrals_owner on public.playground_referrals(referrer);
-- Capture the original code at account creation, never from editable metadata later.
create table public.playground_pending_invites (
  owner uuid primary key references auth.users on delete cascade,
  referrer uuid not null references public.playground_accounts on delete cascade
);
alter table public.playground_invite_codes enable row level security;
alter table public.playground_referrals enable row level security;
alter table public.playground_pending_invites enable row level security;
revoke all on public.playground_invite_codes, public.playground_referrals, public.playground_pending_invites from public, anon, authenticated;
insert into public.playground_invite_codes(owner) select id from public.playground_accounts;

create function public.playground_issue_code() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into public.playground_invite_codes(owner) values (new.id);
  return new;
end;
$$;
create trigger playground_issue_code after insert on public.playground_accounts
for each row execute function public.playground_issue_code();

create function public.playground_capture_signup() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if tg_op = 'INSERT' and new.raw_app_meta_data ->> 'provider' = 'email' then
    insert into public.playground_pending_invites(owner,referrer)
    select new.id, c.owner from public.playground_invite_codes c
    where c.code::text = new.raw_user_meta_data ->> 'playground_ref' and c.owner <> new.id;
  end if;
  if new.last_sign_in_at is not null then
    with signed as (
      delete from public.playground_pending_invites where owner = new.id returning owner, referrer
    ) insert into public.playground_referrals(referee, referrer)
      select owner, referrer from signed on conflict (referee) do nothing;
  end if;
  return new;
end;
$$;
create trigger playground_capture_signup after insert or update of last_sign_in_at on auth.users
for each row execute function public.playground_capture_signup();

-- The pending row exists only for a new Google user. Lock it before consuming
-- the role choice so callbacks cannot attach a code twice or to a returning user.
create function public.playground_join_google(chosen public.playground_role, invite text)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid();
begin
  perform 1 from public.playground_pending_google where owner = uid for update;
  if not found then return; end if;
  perform public.playground_finish_google(chosen);
  insert into public.playground_referrals(referee, referrer)
    select uid, c.owner from public.playground_invite_codes c
    where c.code::text = invite and c.owner <> uid on conflict (referee) do nothing;
end;
$$;
revoke all on function public.playground_join_google from public, anon;
grant execute on function public.playground_join_google to authenticated;

create function public.playground_invite_summary()
returns table(code uuid, founder int, tester int)
language sql stable security definer set search_path='' as $$
  select c.code, count(*) filter(where a.role='founder')::int, count(*) filter(where a.role='tester')::int
  from public.playground_invite_codes c
  left join public.playground_referrals r on r.referrer=c.owner
  left join public.playground_accounts a on a.id=r.referee
  where c.owner=auth.uid() group by c.code
$$;
revoke all on function public.playground_invite_summary from public, anon;
grant execute on function public.playground_invite_summary to authenticated;

create function public.playground_referral_report(page_index int)
returns table(id uuid, referrer text, referee text, role text, "signedUpAt" timestamptz, completed boolean)
language sql stable security definer set search_path='' as $$
  select r.referee, a.email::text, b.email::text, m.role::text, r.signed_up_at,
    case when m.role='tester' then t.owner is not null else coalesce(s.completed,false) end
  from public.playground_referrals r
  join auth.users a on r.referrer=a.id join auth.users b on r.referee=b.id
  join public.playground_accounts m on r.referee=m.id
  left join public.playground_tester_basics t on t.owner=m.id
  left join public.pg_sherlock_context s on s.owner=m.id
  order by r.signed_up_at desc, r.referee limit 51 offset page_index * 50
$$;
revoke all on function public.playground_referral_report from public, anon, authenticated;
grant execute on function public.playground_referral_report to service_role;
commit;
