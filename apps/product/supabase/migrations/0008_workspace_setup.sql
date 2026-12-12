begin;

create table public.playground_pending_google (
  owner uuid primary key references auth.users on delete cascade
);
create table public.playground_tester_basics (
  owner uuid primary key references public.playground_accounts on delete cascade,
  name text not null, country text not null, timezone text not null, interests text not null
);
alter table public.playground_pending_google enable row level security;
alter table public.playground_tester_basics enable row level security;
revoke all on public.playground_pending_google, public.playground_tester_basics from public, anon, authenticated;
grant all on public.playground_pending_google, public.playground_tester_basics to service_role;
-- Keep existing testers in their dashboard, including private profiles.
insert into public.playground_tester_basics
select a.id, coalesce(t.display_name,''), '', '', coalesce(array_to_string(t.focus_areas, ', '),'')
from public.playground_accounts a left join public.playground_tester_profiles t on t.owner_id = a.id
where a.role = 'tester';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  is_founder boolean := coalesce(
    new.raw_app_meta_data ->> 'playground_role',
    new.raw_app_meta_data ->> 'role',
    new.raw_user_meta_data ->> 'role'
  , '') in ('founder', 'recruiter');
  account_name text := coalesce(new.raw_user_meta_data ->> 'full_name', '');
begin
  insert into public.profiles (id, role, full_name, email)
  values (new.id, case when is_founder then 'recruiter'::public.app_role else 'student'::public.app_role end, account_name, new.email)
  on conflict (id) do nothing;

  -- Google supplies no application role. Only accounts created after this
  -- migration enter the pending set. Existing roles are never reassigned.
  if new.raw_app_meta_data ->> 'provider' = 'google'
     and new.raw_app_meta_data ->> 'playground_role' is null then
    insert into public.playground_pending_google(owner) values (new.id);
    return new;
  end if;

  insert into public.playground_accounts (id, role)
  values (new.id, case when is_founder then 'founder'::public.playground_role else 'tester'::public.playground_role end)
  on conflict (id) do nothing;

  if not is_founder then
    insert into public.playground_tester_profiles (owner_id, display_name)
    values (new.id, left(account_name, 100))
    on conflict (owner_id) do nothing;
  end if;
  return new;
end;
$$;

create function public.playground_finish_google(chosen public.playground_role)
returns void language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  delete from public.playground_pending_google where owner = uid;
  if not found then return; end if;
  insert into public.playground_accounts(id, role) values (uid, chosen);
  if chosen = 'tester' then
    insert into public.playground_tester_profiles(owner_id) values (uid);
  else
    update public.profiles set role='recruiter' where id=uid;
  end if;
end;
$$;
revoke all on function public.playground_finish_google from public, anon;
grant execute on function public.playground_finish_google to authenticated;

commit;
