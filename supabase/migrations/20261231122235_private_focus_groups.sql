-- Private study groups. All application access goes through authenticated server routes.
-- No browser role receives direct table access or function execution.
create table public.focus_private_groups (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users(id) on delete cascade,
  cycle text not null check (cycle in ('classic','deep')),
  cycle_started_at timestamptz not null,
  expires_at timestamptz not null,
  closed_at timestamptz,
  invite_hash text unique check (invite_hash is null or invite_hash ~ '^[0-9a-f]{64}$'),
  invite_expires_at timestamptz,
  check (expires_at > cycle_started_at),
  check ((invite_hash is null) = (invite_expires_at is null))
);
create index focus_private_groups_host_idx on public.focus_private_groups(host_id, expires_at);

create table public.focus_private_group_members (
  room_id uuid not null references public.focus_private_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  member_id uuid not null default gen_random_uuid(),
  display_name text not null check (char_length(display_name) between 1 and 80),
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  pulse text check (pulse in ('focused','stuck','break','done')),
  pulse_at timestamptz,
  primary key (room_id,user_id),
  unique (member_id)
);

alter table public.focus_private_groups enable row level security;
alter table public.focus_private_group_members enable row level security;
revoke all on public.focus_private_groups, public.focus_private_group_members from public, anon, authenticated;
grant select, insert, update, delete on public.focus_private_groups, public.focus_private_group_members to service_role;

-- Handles membership enforcement and atomic mutations, with all IDs derived from
-- the authenticated server route. SECURITY INVOKER; client roles cannot execute.
create function public.focus_private_group_action(
  p_action text,
  p_actor uuid,
  p_room uuid default null,
  p_cycle text default null,
  p_hash text default null,
  p_name text default null,
  p_pulse text default null
) returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  g public.focus_private_groups%rowtype;
  t timestamptz := clock_timestamp();
  n text;
begin
  if p_actor is null then raise exception 'GROUP_UNAUTHORIZED'; end if;
  n := coalesce(nullif(left(trim(p_name),80),''),'Learner');
  if p_action = 'create' then
    -- Serialize concurrent creation for a host. Active room limit prevents unbounded writes.
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_actor::text,0));
    if p_cycle is null or p_cycle not in ('classic','deep') or p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then
      raise exception 'GROUP_INVALID';
    end if;
    if (select count(*) from public.focus_private_groups where host_id=p_actor and closed_at is null and expires_at>t) >= 3 then
      raise exception 'GROUP_HOST_LIMIT';
    end if;
    insert into public.focus_private_groups(host_id,cycle,cycle_started_at,expires_at,invite_hash,invite_expires_at)
      values(p_actor,p_cycle,t,t+interval '24 hours',p_hash,t+interval '24 hours')
      returning * into g;
    insert into public.focus_private_group_members(room_id,user_id,display_name,joined_at,last_seen_at)
      values(g.id,p_actor,n,t,t);
  elsif p_action = 'join' then
    if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then raise exception 'GROUP_NOT_FOUND'; end if;
    select * into g from public.focus_private_groups
      where invite_hash=p_hash and invite_expires_at>t and expires_at>t and closed_at is null
      for update;
    if not found then raise exception 'GROUP_NOT_FOUND'; end if;
    -- Room row lock serializes acceptance, rotation, closure and the member cap.
    if not exists(select 1 from public.focus_private_group_members where room_id=g.id and user_id=p_actor) then
      if (select count(*) from public.focus_private_group_members where room_id=g.id) >= 12 then
        raise exception 'GROUP_FULL';
      end if;
      insert into public.focus_private_group_members(room_id,user_id,display_name,joined_at,last_seen_at)
        values(g.id,p_actor,n,t,t);
    else
      update public.focus_private_group_members set last_seen_at=t where room_id=g.id and user_id=p_actor;
    end if;
  else
    if p_action not in ('get','presence','rotate','revoke','close') then raise exception 'GROUP_INVALID'; end if;
    select * into g from public.focus_private_groups where id=p_room and expires_at>t and closed_at is null for update;
    if not found or not exists(select 1 from public.focus_private_group_members where room_id=g.id and user_id=p_actor) then
      raise exception 'GROUP_NOT_FOUND';
    end if;
    if p_action in ('rotate','revoke','close') and g.host_id<>p_actor then raise exception 'GROUP_FORBIDDEN'; end if;
    if p_action = 'rotate' then
      if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then raise exception 'GROUP_INVALID'; end if;
      update public.focus_private_groups set invite_hash=p_hash,invite_expires_at=g.expires_at where id=g.id returning * into g;
    elsif p_action = 'revoke' then
      update public.focus_private_groups set invite_hash=null,invite_expires_at=null where id=g.id returning * into g;
    elsif p_action = 'close' then
      update public.focus_private_groups set closed_at=t,invite_hash=null,invite_expires_at=null where id=g.id;
      return jsonb_build_object('ok',true);
    elsif p_action = 'presence' then
      if p_pulse is not null and p_pulse not in ('focused','stuck','break','done') then raise exception 'GROUP_INVALID'; end if;
      -- A heartbeat without a pulse keeps the previous reaction. Rate-limit writes to once per 3s.
      update public.focus_private_group_members
        set last_seen_at=t,
          pulse=case when p_pulse is not null then p_pulse else pulse end,
          pulse_at=case when p_pulse is not null then t else pulse_at end
        where room_id=g.id and user_id=p_actor and last_seen_at<=t-interval '3 seconds';
    end if;
  end if;
  -- Never return auth user IDs, invite hashes, emails, or client-provided clock state.
  return jsonb_build_object('room',jsonb_build_object(
    'id',g.id,'cycle',g.cycle,
    'serverNow',floor(extract(epoch from t)*1000)::bigint,
    'cycleStartedAt',floor(extract(epoch from g.cycle_started_at)*1000)::bigint,
    'expiresAt',floor(extract(epoch from g.expires_at)*1000)::bigint,
    'isHost',g.host_id=p_actor,
    'selfMemberId',(select member_id from public.focus_private_group_members where room_id=g.id and user_id=p_actor),
    'members',coalesce((select jsonb_agg(jsonb_build_object(
      'id',m.member_id,'displayName',m.display_name,
      'pulse',case when m.pulse_at>t-interval '60 seconds' then m.pulse else null end,
      'lastSeenAt',floor(extract(epoch from m.last_seen_at)*1000)::bigint
    ) order by m.joined_at,m.member_id) from public.focus_private_group_members m where m.room_id=g.id),'[]'::jsonb)
  ));
end;
$$;
revoke all on function public.focus_private_group_action(text,uuid,uuid,text,text,text,text) from public, anon, authenticated;
grant execute on function public.focus_private_group_action(text,uuid,uuid,text,text,text,text) to service_role;
