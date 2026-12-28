-- Parent weekly progress reports
-- Apply after 20261222100000_init_auth_billing_comments.sql
-- Students manage only their own share token. Parents never query these tables
-- directly; the Next.js server looks up a hashed token and returns a public summary.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Share tokens (one active capability URL per student)
-- ---------------------------------------------------------------------------
create table if not exists public.parent_report_shares (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  token text not null unique,
  token_hash text not null unique,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint parent_report_shares_token_len check (char_length(token) between 24 and 128),
  constraint parent_report_shares_token_hash_len check (char_length(token_hash) = 64)
);

create index if not exists parent_report_shares_token_hash_idx
  on public.parent_report_shares (token_hash)
  where revoked_at is null;

alter table public.parent_report_shares enable row level security;

drop policy if exists "parent_report_shares_select_own" on public.parent_report_shares;
create policy "parent_report_shares_select_own"
  on public.parent_report_shares for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "parent_report_shares_insert_own" on public.parent_report_shares;
create policy "parent_report_shares_insert_own"
  on public.parent_report_shares for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "parent_report_shares_update_own" on public.parent_report_shares;
create policy "parent_report_shares_update_own"
  on public.parent_report_shares for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "parent_report_shares_delete_own" on public.parent_report_shares;
create policy "parent_report_shares_delete_own"
  on public.parent_report_shares for delete
  to authenticated
  using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Weekly public snapshots (no emails, passwords, or chat transcripts)
-- ---------------------------------------------------------------------------
create table if not exists public.parent_progress_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  display_name text not null,
  grade_label text not null,
  board_label text not null,
  week_start date not null,
  week_end date not null,
  summary jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint parent_progress_snapshots_display_name_len
    check (char_length(display_name) between 1 and 80),
  constraint parent_progress_snapshots_grade_label_len
    check (char_length(grade_label) between 1 and 80),
  constraint parent_progress_snapshots_board_label_len
    check (char_length(board_label) between 1 and 80)
);

alter table public.parent_progress_snapshots enable row level security;

drop policy if exists "parent_progress_snapshots_select_own" on public.parent_progress_snapshots;
create policy "parent_progress_snapshots_select_own"
  on public.parent_progress_snapshots for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "parent_progress_snapshots_insert_own" on public.parent_progress_snapshots;
create policy "parent_progress_snapshots_insert_own"
  on public.parent_progress_snapshots for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "parent_progress_snapshots_update_own" on public.parent_progress_snapshots;
create policy "parent_progress_snapshots_update_own"
  on public.parent_progress_snapshots for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- No anon policies: parents cannot read tables with the publishable key.

create or replace function public.hash_parent_report_token(p_token text)
returns text
language sql
immutable
as $$
  select encode(extensions.digest(convert_to(p_token, 'UTF8'), 'sha256'), 'hex');
$$;

revoke all on function public.hash_parent_report_token(text) from public;
grant execute on function public.hash_parent_report_token(text) to service_role;

-- Public parent lookup. Returns only the sanitized weekly summary.
create or replace function public.get_public_parent_report(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text;
  v_share public.parent_report_shares%rowtype;
  v_snapshot public.parent_progress_snapshots%rowtype;
begin
  if p_token is null or char_length(p_token) < 24 or char_length(p_token) > 128 then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  v_hash := public.hash_parent_report_token(p_token);

  select * into v_share
  from public.parent_report_shares
  where token_hash = v_hash
  limit 1;

  if not found or v_share.revoked_at is not null then
    return jsonb_build_object('ok', false, 'reason', 'unavailable');
  end if;

  select * into v_snapshot
  from public.parent_progress_snapshots
  where user_id = v_share.user_id
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'pending');
  end if;

  return jsonb_build_object(
    'ok', true,
    'displayName', v_snapshot.display_name,
    'gradeLabel', v_snapshot.grade_label,
    'boardLabel', v_snapshot.board_label,
    'weekStart', v_snapshot.week_start,
    'weekEnd', v_snapshot.week_end,
    'summary', v_snapshot.summary,
    'updatedAt', v_snapshot.updated_at
  );
end;
$$;

revoke all on function public.get_public_parent_report(text) from public;
grant execute on function public.get_public_parent_report(text) to anon, authenticated, service_role;
