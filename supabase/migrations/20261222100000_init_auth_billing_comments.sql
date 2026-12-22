-- Theory of Intelligence production schema
-- Apply in the Supabase SQL editor (or `supabase db push`) in filename order.
-- Requires the Auth schema that Supabase provisions automatically.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  learning_track text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, learning_track)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'learning_track'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Subscriptions, entitlements, payment events
-- ---------------------------------------------------------------------------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider in ('paddle', 'safepay')),
  provider_customer_id text,
  provider_subscription_id text not null,
  plan_id text not null,
  status text not null check (status in ('active', 'trialing', 'past_due', 'paused', 'canceled', 'expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.subscriptions
  drop constraint if exists subscriptions_provider_subscription_id_key;
alter table public.subscriptions
  add constraint subscriptions_provider_subscription_id_key
  unique (provider, provider_subscription_id);

create index if not exists subscriptions_user_status_idx
  on public.subscriptions (user_id, status);

create table if not exists public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  feature_key text not null,
  source text not null,
  subscription_id uuid references public.subscriptions (id) on delete set null,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, feature_key)
);

create index if not exists entitlements_user_idx on public.entitlements (user_id);

create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('paddle', 'safepay')),
  provider_event_id text not null,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz,
  processing_error text,
  created_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

create table if not exists public.checkout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider in ('paddle', 'safepay')),
  plan_id text not null,
  provider_checkout_id text,
  amount_minor integer,
  currency text,
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed', 'canceled')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists checkout_sessions_user_idx on public.checkout_sessions (user_id, created_at desc);
create unique index if not exists checkout_sessions_provider_checkout_uidx
  on public.checkout_sessions (provider, provider_checkout_id)
  where provider_checkout_id is not null;

alter table public.subscriptions enable row level security;
alter table public.entitlements enable row level security;
alter table public.payment_events enable row level security;
alter table public.checkout_sessions enable row level security;

drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own"
  on public.subscriptions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "entitlements_select_own" on public.entitlements;
create policy "entitlements_select_own"
  on public.entitlements for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "checkout_sessions_select_own" on public.checkout_sessions;
create policy "checkout_sessions_select_own"
  on public.checkout_sessions for select
  to authenticated
  using (auth.uid() = user_id);

-- payment_events is service-role only (no client policies).

-- ---------------------------------------------------------------------------
-- Comments (replaces .data/comments.json)
-- ---------------------------------------------------------------------------
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null,
  page_title text not null,
  author_name text not null,
  author_email text,
  user_id uuid references auth.users (id) on delete set null,
  content text not null,
  created_at timestamptz not null default now(),
  constraint comments_page_slug_len check (char_length(page_slug) between 1 and 300),
  constraint comments_page_title_len check (char_length(page_title) between 1 and 300),
  constraint comments_author_name_len check (char_length(author_name) between 1 and 100),
  constraint comments_content_len check (char_length(content) between 3 and 5000)
);

create index if not exists comments_page_slug_created_idx
  on public.comments (page_slug, created_at desc);

alter table public.comments enable row level security;

-- Public listing is served by the Next.js API using the service role so emails
-- are never returned to browsers. Direct table reads stay closed.

-- ---------------------------------------------------------------------------
-- AI usage quotas
-- ---------------------------------------------------------------------------
create table if not exists public.ai_usage_counters (
  subject_key text not null,
  feature text not null,
  period_kind text not null check (period_kind in ('day', 'month')),
  period_start date not null,
  request_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (subject_key, feature, period_kind, period_start)
);

alter table public.ai_usage_counters enable row level security;

create or replace function public.consume_ai_quota(
  p_subject_key text,
  p_feature text,
  p_daily_limit integer,
  p_monthly_limit integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day date := (timezone('utc', now()))::date;
  v_month date := date_trunc('month', timezone('utc', now()))::date;
  v_day_count integer;
  v_month_count integer;
begin
  if p_daily_limit < 1 or p_monthly_limit < 1 then
    return jsonb_build_object('allowed', false, 'reason', 'invalid_limits');
  end if;

  insert into public.ai_usage_counters (subject_key, feature, period_kind, period_start, request_count)
  values (p_subject_key, p_feature, 'day', v_day, 0)
  on conflict (subject_key, feature, period_kind, period_start) do nothing;

  insert into public.ai_usage_counters (subject_key, feature, period_kind, period_start, request_count)
  values (p_subject_key, p_feature, 'month', v_month, 0)
  on conflict (subject_key, feature, period_kind, period_start) do nothing;

  select request_count into v_day_count
  from public.ai_usage_counters
  where subject_key = p_subject_key
    and feature = p_feature
    and period_kind = 'day'
    and period_start = v_day
  for update;

  select request_count into v_month_count
  from public.ai_usage_counters
  where subject_key = p_subject_key
    and feature = p_feature
    and period_kind = 'month'
    and period_start = v_month
  for update;

  if v_day_count >= p_daily_limit then
    return jsonb_build_object(
      'allowed', false,
      'reason', 'daily_limit',
      'day_count', v_day_count,
      'month_count', v_month_count,
      'daily_limit', p_daily_limit,
      'monthly_limit', p_monthly_limit
    );
  end if;

  if v_month_count >= p_monthly_limit then
    return jsonb_build_object(
      'allowed', false,
      'reason', 'monthly_limit',
      'day_count', v_day_count,
      'month_count', v_month_count,
      'daily_limit', p_daily_limit,
      'monthly_limit', p_monthly_limit
    );
  end if;

  update public.ai_usage_counters
  set request_count = request_count + 1, updated_at = now()
  where subject_key = p_subject_key
    and feature = p_feature
    and period_kind = 'day'
    and period_start = v_day;

  update public.ai_usage_counters
  set request_count = request_count + 1, updated_at = now()
  where subject_key = p_subject_key
    and feature = p_feature
    and period_kind = 'month'
    and period_start = v_month;

  return jsonb_build_object(
    'allowed', true,
    'day_count', v_day_count + 1,
    'month_count', v_month_count + 1,
    'daily_limit', p_daily_limit,
    'monthly_limit', p_monthly_limit
  );
end;
$$;

revoke all on function public.consume_ai_quota(text, text, integer, integer) from public;
grant execute on function public.consume_ai_quota(text, text, integer, integer) to service_role;
