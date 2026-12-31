-- Personal Focus is private. Retire the legacy public leaderboard read path
-- while retaining every historical row and existing owner-only focus data.
-- No deletion or alteration of sessions, stats or private group records.
revoke select on public.focus_weekly_leaderboard from public, anon, authenticated;
drop policy if exists "focus_weekly_leaderboard_select_public"
  on public.focus_weekly_leaderboard;
