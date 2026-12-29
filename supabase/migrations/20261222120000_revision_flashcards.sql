-- Smart revision flashcards and spaced-repetition sync.
-- Optional: the app stores decks in localStorage even if this migration is not applied.

create table if not exists public.revision_decks (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  source_kind text not null check (source_kind in ('chapter', 'photo')),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id),
  constraint revision_decks_id_len check (char_length(id) between 1 and 180),
  constraint revision_decks_title_len check (char_length(title) between 1 and 180)
);

create index if not exists revision_decks_user_updated_idx
  on public.revision_decks (user_id, updated_at desc);

create table if not exists public.revision_card_reviews (
  user_id uuid not null references auth.users (id) on delete cascade,
  deck_id text not null,
  card_id text not null,
  payload jsonb not null,
  due_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, card_id),
  constraint revision_card_reviews_deck_len check (char_length(deck_id) between 1 and 180),
  constraint revision_card_reviews_card_len check (char_length(card_id) between 1 and 180)
);

create index if not exists revision_card_reviews_user_due_idx
  on public.revision_card_reviews (user_id, due_at);

alter table public.revision_decks enable row level security;
alter table public.revision_card_reviews enable row level security;

drop policy if exists "revision_decks_select_own" on public.revision_decks;
create policy "revision_decks_select_own"
  on public.revision_decks for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "revision_decks_insert_own" on public.revision_decks;
create policy "revision_decks_insert_own"
  on public.revision_decks for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "revision_decks_update_own" on public.revision_decks;
create policy "revision_decks_update_own"
  on public.revision_decks for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "revision_decks_delete_own" on public.revision_decks;
create policy "revision_decks_delete_own"
  on public.revision_decks for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "revision_reviews_select_own" on public.revision_card_reviews;
create policy "revision_reviews_select_own"
  on public.revision_card_reviews for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "revision_reviews_insert_own" on public.revision_card_reviews;
create policy "revision_reviews_insert_own"
  on public.revision_card_reviews for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "revision_reviews_update_own" on public.revision_card_reviews;
create policy "revision_reviews_update_own"
  on public.revision_card_reviews for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "revision_reviews_delete_own" on public.revision_card_reviews;
create policy "revision_reviews_delete_own"
  on public.revision_card_reviews for delete
  to authenticated
  using (auth.uid() = user_id);
