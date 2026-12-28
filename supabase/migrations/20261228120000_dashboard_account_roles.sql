-- Dashboard role onboarding. Review and apply separately before deploying the new dashboard.
-- Existing accounts choose once at next sign-in; old learning_track values are not authorization.
create table if not exists public.dashboard_account_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student', 'parent', 'teacher')),
  chosen_at timestamptz not null default now()
);
alter table public.dashboard_account_roles enable row level security;
revoke all on public.dashboard_account_roles from anon, authenticated;
grant select on public.dashboard_account_roles to authenticated;
drop policy if exists "dashboard_role_read_own" on public.dashboard_account_roles;
create policy "dashboard_role_read_own" on public.dashboard_account_roles
  for select to authenticated using (auth.uid() = user_id);

-- Atomic first choice: even simultaneous attempts cannot replace an existing role.
create or replace function public.choose_dashboard_role(chosen_role text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  locked_role text;
begin
  if uid is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if chosen_role is null or chosen_role not in ('student', 'parent', 'teacher') then
    raise exception 'Invalid dashboard role' using errcode = '22023';
  end if;
  insert into public.dashboard_account_roles(user_id, role) values (uid, chosen_role)
    on conflict (user_id) do nothing;
  select role into locked_role from public.dashboard_account_roles where user_id = uid;
  return locked_role;
end;
$$;
revoke all on function public.choose_dashboard_role(text) from public, anon;
grant execute on function public.choose_dashboard_role(text) to authenticated;

-- Email signup's explicit role is locked when the auth account is created.
-- Social signup omits this metadata and goes through the one-time picker.
create or replace function public.lock_signup_dashboard_role()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  selected text := new.raw_user_meta_data ->> 'signup_dashboard_role';
begin
  if new.raw_app_meta_data ->> 'provider' = 'email'
     and selected in ('student', 'parent', 'teacher') then
    insert into public.dashboard_account_roles(user_id, role) values (new.id, selected)
      on conflict (user_id) do nothing;
  end if;
  return new;
end;
$$;
revoke all on function public.lock_signup_dashboard_role() from public, anon, authenticated;
drop trigger if exists on_auth_dashboard_role_created on auth.users;
create trigger on_auth_dashboard_role_created after insert on auth.users
  for each row execute function public.lock_signup_dashboard_role();
