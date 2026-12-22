-- Optional Mistake Bank sync table.
-- The app stores mistakes in localStorage by default. Apply this only if you
-- want signed-in cloud backup. Do not run destructive changes against production
-- without a backup.

create table if not exists public.mistake_bank_entries (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  question text not null,
  topic text,
  subject text,
  class_level text,
  board text,
  wrong_answer text,
  correct_answer text,
  explanation text,
  error_type text,
  status text,
  review_count integer not null default 0,
  correct_streak integer not null default 0,
  next_review_at timestamptz,
  last_reviewed_at timestamptz,
  source text,
  source_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists mistake_bank_entries_user_id_idx
  on public.mistake_bank_entries (user_id, updated_at desc);

alter table public.mistake_bank_entries enable row level security;

drop policy if exists "mistake_bank_select_own" on public.mistake_bank_entries;
create policy "mistake_bank_select_own"
  on public.mistake_bank_entries for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "mistake_bank_insert_own" on public.mistake_bank_entries;
create policy "mistake_bank_insert_own"
  on public.mistake_bank_entries for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "mistake_bank_update_own" on public.mistake_bank_entries;
create policy "mistake_bank_update_own"
  on public.mistake_bank_entries for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "mistake_bank_delete_own" on public.mistake_bank_entries;
create policy "mistake_bank_delete_own"
  on public.mistake_bank_entries for delete
  to authenticated
  using (auth.uid() = user_id);
