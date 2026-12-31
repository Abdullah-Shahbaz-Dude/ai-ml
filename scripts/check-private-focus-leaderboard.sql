\set ON_ERROR_STOP on
-- Disposable local PostgreSQL cluster ONLY, using pg_virtualenv.
create role anon noinherit;
create role authenticated noinherit;
create role service_role bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$select null::uuid$$;
insert into auth.users values ('00000000-0000-4000-8000-000000000001');
\ir ../supabase/migrations/20261222130000_focus_rooms_streaks.sql
insert into public.focus_weekly_leaderboard(user_id,week_start,grade_group,display_name,focus_minutes,sessions_completed)
values ('00000000-0000-4000-8000-000000000001','2026-12-28','overall','Fixture',25,1);
insert into public.focus_sessions(user_id,room_id,grade_group,cycle_kind,focus_minutes,study_date)
values ('00000000-0000-4000-8000-000000000001','stem','stem','classic',25,'2026-12-31');
insert into public.focus_daily_stats(user_id,study_date,focus_minutes,sessions_completed)
values ('00000000-0000-4000-8000-000000000001','2026-12-31',25,1);
\ir ../supabase/migrations/20261231122236_retire_public_focus_leaderboard.sql
-- Repeat safely to confirm the retirement migration is idempotent.
\ir ../supabase/migrations/20261231122236_retire_public_focus_leaderboard.sql
do $$
begin
  if has_table_privilege('anon','public.focus_weekly_leaderboard','SELECT') or
     has_table_privilege('authenticated','public.focus_weekly_leaderboard','SELECT') or
     exists(select from pg_policies where schemaname='public' and tablename='focus_weekly_leaderboard' and policyname='focus_weekly_leaderboard_select_public')
  then raise exception 'Leaderboard still public'; end if;
  if not has_table_privilege('service_role','public.focus_weekly_leaderboard','SELECT') or
     not has_table_privilege('authenticated','public.focus_sessions','SELECT,INSERT') or
     not has_table_privilege('authenticated','public.focus_daily_stats','SELECT,UPDATE')
  then raise exception 'Unrelated permission changed'; end if;
  if (select count(*) from public.focus_weekly_leaderboard) <> 1 or
     (select count(*) from public.focus_sessions) <> 1 or
     (select count(*) from public.focus_daily_stats) <> 1
  then raise exception 'Historical row lost'; end if;
end $$;
set role anon;
do $$
begin
  begin perform * from public.focus_weekly_leaderboard; raise exception 'Unexpected anon read'; exception when insufficient_privilege then null; end;
end $$;
reset role;
set role authenticated;
do $$
begin
  begin perform * from public.focus_weekly_leaderboard; raise exception 'Unexpected authenticated read'; exception when insufficient_privilege then null; end;
end $$;
reset role;
select 'Leaderboard retirement: anonymous and authenticated reads denied; all historical rows retained.' as result;
