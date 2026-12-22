-- Study With Me: focus sessions, daily streaks, and weekly leaderboard.
-- Apply after 20261222100000_init_auth_billing_comments.sql
-- and 20261222120000_parent_weekly_progress_reports.sql.
-- Realtime Presence/Broadcast use public channels named focus-room:<room_id>
-- and do not require extra tables.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Preferences (daily target + last grade room)
-- ---------------------------------------------------------------------------
create table if not exists public.focus_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  daily_target_minutes integer not null default 60
    check (daily_target_minutes between 15 and 240),
  grade_group text not null default 'stem'
    check (grade_group in ('matric', 'fsc1', 'fsc2', 'stem')),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Completed Pomodoro sessions
-- ---------------------------------------------------------------------------
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  room_id text not null
    check (room_id in ('matric', 'fsc1', 'fsc2', 'stem')),
  grade_group text not null
    check (grade_group in ('matric', 'fsc1', 'fsc2', 'stem')),
  cycle_kind text not null check (cycle_kind in ('classic', 'deep')),
  focus_minutes integer not null check (focus_minutes in (25, 50)),
  study_date date not null,
  goals jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default now()
);

create index if not exists focus_sessions_user_date_idx
  on public.focus_sessions (user_id, study_date desc, completed_at desc);

create index if not exists focus_sessions_user_completed_idx
  on public.focus_sessions (user_id, completed_at desc);

-- ---------------------------------------------------------------------------
-- Daily aggregates used for streaks and history
-- ---------------------------------------------------------------------------
create table if not exists public.focus_daily_stats (
  user_id uuid not null references auth.users (id) on delete cascade,
  study_date date not null,
  focus_minutes integer not null default 0 check (focus_minutes >= 0),
  sessions_completed integer not null default 0 check (sessions_completed >= 0),
  daily_target_minutes integer not null default 60
    check (daily_target_minutes between 15 and 240),
  target_met boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, study_date)
);

create index if not exists focus_daily_stats_user_date_idx
  on public.focus_daily_stats (user_id, study_date desc);

-- ---------------------------------------------------------------------------
-- Weekly leaderboard (display names only; no emails)
-- grade_group = 'overall' stores the cross-room total
-- ---------------------------------------------------------------------------
create table if not exists public.focus_weekly_leaderboard (
  user_id uuid not null references auth.users (id) on delete cascade,
  week_start date not null,
  grade_group text not null
    check (grade_group in ('matric', 'fsc1', 'fsc2', 'stem', 'overall')),
  display_name text not null
    check (char_length(display_name) between 1 and 80),
  focus_minutes integer not null default 0 check (focus_minutes >= 0),
  sessions_completed integer not null default 0 check (sessions_completed >= 0),
  current_streak integer not null default 0 check (current_streak >= 0),
  is_pro boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, week_start, grade_group)
);

create index if not exists focus_weekly_leaderboard_rank_idx
  on public.focus_weekly_leaderboard (week_start, grade_group, focus_minutes desc, current_streak desc);

-- ---------------------------------------------------------------------------
-- Grants (required when new public tables are not auto-exposed)
-- ---------------------------------------------------------------------------
grant select, insert, update on public.focus_preferences to authenticated;
grant select, insert on public.focus_sessions to authenticated;
grant select, insert, update on public.focus_daily_stats to authenticated;
grant select on public.focus_weekly_leaderboard to anon, authenticated;

grant select, insert, update, delete on public.focus_preferences to service_role;
grant select, insert, update, delete on public.focus_sessions to service_role;
grant select, insert, update, delete on public.focus_daily_stats to service_role;
grant select, insert, update, delete on public.focus_weekly_leaderboard to service_role;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.focus_preferences enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.focus_daily_stats enable row level security;
alter table public.focus_weekly_leaderboard enable row level security;

drop policy if exists "focus_preferences_select_own" on public.focus_preferences;
create policy "focus_preferences_select_own"
  on public.focus_preferences for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "focus_preferences_insert_own" on public.focus_preferences;
create policy "focus_preferences_insert_own"
  on public.focus_preferences for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "focus_preferences_update_own" on public.focus_preferences;
create policy "focus_preferences_update_own"
  on public.focus_preferences for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "focus_sessions_select_own" on public.focus_sessions;
create policy "focus_sessions_select_own"
  on public.focus_sessions for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "focus_sessions_insert_own" on public.focus_sessions;
create policy "focus_sessions_insert_own"
  on public.focus_sessions for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "focus_daily_stats_select_own" on public.focus_daily_stats;
create policy "focus_daily_stats_select_own"
  on public.focus_daily_stats for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "focus_daily_stats_insert_own" on public.focus_daily_stats;
create policy "focus_daily_stats_insert_own"
  on public.focus_daily_stats for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "focus_daily_stats_update_own" on public.focus_daily_stats;
create policy "focus_daily_stats_update_own"
  on public.focus_daily_stats for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "focus_weekly_leaderboard_select_public" on public.focus_weekly_leaderboard;
create policy "focus_weekly_leaderboard_select_public"
  on public.focus_weekly_leaderboard for select
  to anon, authenticated
  using (true);

-- Leaderboard writes stay on the service role so clients cannot spoof is_pro,
-- minutes, or another student's display name.
