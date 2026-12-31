\set ON_ERROR_STOP on
-- Run ONLY in a disposable local PostgreSQL cluster with pg_virtualenv.
create role anon noinherit;
create role authenticated noinherit;
create role service_role bypassrls;
create schema auth;
create table auth.users(id uuid primary key);
insert into auth.users select ('00000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid from generate_series(1,16) i;
\ir ../supabase/migrations/20261231122235_private_focus_groups.sql
do $$
begin
  if has_table_privilege('authenticated','public.focus_private_groups','SELECT') or
     has_table_privilege('anon','public.focus_private_group_members','SELECT') or
     has_function_privilege('authenticated','public.focus_private_group_action(text,uuid,uuid,text,text,text,text)','EXECUTE') or
     has_function_privilege('anon','public.focus_private_group_action(text,uuid,uuid,text,text,text,text)','EXECUTE')
  then raise exception 'Direct client access unexpectedly granted'; end if;
end $$;
set role service_role;
do $$
declare
  host uuid := '00000000-0000-4000-8000-000000000001';
  guest uuid := '00000000-0000-4000-8000-000000000002';
  stranger uuid := '00000000-0000-4000-8000-000000000003';
  r uuid;
  x jsonb;
  started bigint;
begin
  x := public.focus_private_group_action('create',host,null,'classic',repeat('a',64),'Host');
  r := (x#>>'{room,id}')::uuid;
  started := (x#>>'{room,cycleStartedAt}')::bigint;
  if x#>>'{room,isHost}'<>'true' or jsonb_array_length(x#>'{room,members}')<>1 or x#>>'{room,selfMemberId}' is distinct from x#>>'{room,members,0,id}' or x::text like '%'||host::text||'%' or x::text like '%'||repeat('a',64)||'%'
  then raise exception 'Create payload'; end if;
  begin perform public.focus_private_group_action('get',stranger,r); raise exception 'unexpected success'; exception when raise_exception then if sqlerrm<>'GROUP_NOT_FOUND' then raise; end if; end;
  x := public.focus_private_group_action('join',guest,null,null,repeat('a',64),'Guest');
  if jsonb_array_length(x#>'{room,members}')<>2 or x#>>'{room,isHost}'<>'false' or x#>>'{room,selfMemberId}' is distinct from (select member_id::text from public.focus_private_group_members where room_id=r and user_id=guest) or x#>>'{room,selfMemberId}'=guest::text or (x#>>'{room,cycleStartedAt}')::bigint<>started then raise exception 'Join payload'; end if;
  x := public.focus_private_group_action('join',guest,null,null,repeat('a',64),'Guest');
  if jsonb_array_length(x#>'{room,members}')<>2 then raise exception 'Duplicate membership'; end if;
  begin perform public.focus_private_group_action('rotate',guest,r,null,repeat('b',64));raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'GROUP_FORBIDDEN' then raise;end if;end;
  begin perform public.focus_private_group_action('presence',stranger,r,null,null,null,'focused');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'GROUP_NOT_FOUND' then raise;end if;end;
  -- Move last_seen in disposable fixture to simulate elapsed time.
  update public.focus_private_group_members set last_seen_at=clock_timestamp()-interval '4 seconds' where room_id=r and user_id=guest;
  x := public.focus_private_group_action('presence',guest,r,null,null,null,'focused');
  if x#>>'{room,members,1,pulse}'<>'focused' then raise exception 'Missing reaction'; end if;
  begin perform public.focus_private_group_action('presence',guest,r,null,null,null,'bad');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'GROUP_INVALID' then raise;end if;end;
  perform public.focus_private_group_action('rotate',host,r,null,repeat('b',64));
  begin perform public.focus_private_group_action('join',stranger,null,null,repeat('a',64),'Stranger');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'GROUP_NOT_FOUND' then raise;end if;end;
  for i in 3..12 loop
    perform public.focus_private_group_action('join',('00000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid,null,null,repeat('b',64),'Guest');
  end loop;
  begin perform public.focus_private_group_action('join','00000000-0000-4000-8000-000000000013',null,null,repeat('b',64),'More');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'GROUP_FULL' then raise;end if;end;
  perform public.focus_private_group_action('revoke',host,r);
  begin perform public.focus_private_group_action('join',stranger,null,null,repeat('b',64),'Stranger');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'GROUP_NOT_FOUND' then raise;end if;end;
  if public.focus_private_group_action('get',guest,r)#>>'{room,isHost}'<>'false' then raise exception 'Existing member lost access';end if;
  perform public.focus_private_group_action('rotate',host,r,null,repeat('c',64));
  update public.focus_private_groups set invite_expires_at=clock_timestamp()-interval '1 second' where id=r;
  begin perform public.focus_private_group_action('join',stranger,null,null,repeat('c',64),'Stranger');raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'GROUP_NOT_FOUND' then raise;end if;end;
  perform public.focus_private_group_action('close',host,r);
  begin perform public.focus_private_group_action('get',guest,r);raise exception 'unexpected success';exception when raise_exception then if sqlerrm<>'GROUP_NOT_FOUND' then raise;end if;end;
end $$;
reset role;
select 'Private group SQL isolation, membership, caps, invite, reaction, expiry and closure checks passed' as result;
