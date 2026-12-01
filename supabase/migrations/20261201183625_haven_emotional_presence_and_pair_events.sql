create table if not exists public.haven_pairs (
 id uuid primary key default gen_random_uuid(),
 user_one uuid not null references auth.users(id) on delete cascade,
 user_two uuid not null references auth.users(id) on delete cascade,
 created_by uuid not null references auth.users(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','active','rejected','blocked','closed')),
 created_at timestamptz not null default now(), accepted_at timestamptz,
 constraint haven_pairs_distinct_users check(user_one<>user_two),
 constraint haven_pairs_ordered_users check(user_one<user_two),
 constraint haven_pairs_unique unique(user_one,user_two)
);
create table if not exists public.haven_emotion_status(
 pair_id uuid not null references public.haven_pairs(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 emotion_key text not null check(emotion_key in ('miss','thinking','close','happy','tired','calm','need_attention','need_space','love')),
 note text check(note is null or char_length(note)<=160),
 updated_at timestamptz not null default now(), expires_at timestamptz,
 primary key(pair_id,user_id)
);
create table if not exists public.haven_emotion_events(
 id uuid primary key default gen_random_uuid(),
 pair_id uuid not null references public.haven_pairs(id) on delete cascade,
 sender_id uuid not null references auth.users(id) on delete cascade,
 recipient_id uuid not null references auth.users(id) on delete cascade,
 event_type text not null check(event_type in ('nudge','reaction')),
 emotion_key text check(emotion_key is null or emotion_key in ('miss','thinking','close','happy','tired','calm','need_attention','need_space','love')),
 message text check(message is null or char_length(message)<=160),
 created_at timestamptz not null default now(), read_at timestamptz,
 constraint haven_emotion_events_distinct_users check(sender_id<>recipient_id)
);
create index if not exists haven_pairs_user_one_status_idx on public.haven_pairs(user_one,status);
create index if not exists haven_pairs_user_two_status_idx on public.haven_pairs(user_two,status);
create index if not exists haven_emotion_status_user_updated_idx on public.haven_emotion_status(user_id,updated_at desc);
create index if not exists haven_emotion_events_recipient_created_idx on public.haven_emotion_events(recipient_id,created_at desc);
create index if not exists haven_emotion_events_pair_created_idx on public.haven_emotion_events(pair_id,created_at desc);
alter table public.haven_pairs enable row level security;
alter table public.haven_emotion_status enable row level security;
alter table public.haven_emotion_events enable row level security;
drop policy if exists haven_pairs_select_participant on public.haven_pairs;
create policy haven_pairs_select_participant on public.haven_pairs for select to authenticated using((select auth.uid()) in(user_one,user_two));
drop policy if exists haven_emotion_status_select_pair on public.haven_emotion_status;
create policy haven_emotion_status_select_pair on public.haven_emotion_status for select to authenticated using(exists(select 1 from public.haven_pairs p where p.id=pair_id and p.status='active' and (select auth.uid()) in(p.user_one,p.user_two)));
drop policy if exists haven_emotion_events_select_pair on public.haven_emotion_events;
create policy haven_emotion_events_select_pair on public.haven_emotion_events for select to authenticated using(exists(select 1 from public.haven_pairs p where p.id=pair_id and p.status='active' and (select auth.uid()) in(p.user_one,p.user_two)));
drop policy if exists haven_emotion_events_update_recipient on public.haven_emotion_events;
create policy haven_emotion_events_update_recipient on public.haven_emotion_events for update to authenticated using(recipient_id=(select auth.uid())) with check(recipient_id=(select auth.uid()));
revoke all on public.haven_pairs,public.haven_emotion_status,public.haven_emotion_events from anon,authenticated;
grant select on public.haven_pairs,public.haven_emotion_status,public.haven_emotion_events to authenticated;
grant update(read_at) on public.haven_emotion_events to authenticated;
create or replace function public.haven_create_pair_invite(p_partner_id uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_one uuid;v_two uuid;v_pair_id uuid;
begin
 if v_user is null then raise exception 'authentication_required';end if;
 if p_partner_id is null or p_partner_id=v_user then raise exception 'invalid_partner';end if;
 if not exists(select 1 from auth.users u where u.id=p_partner_id) then raise exception 'partner_not_found';end if;
 v_one:=least(v_user,p_partner_id);v_two:=greatest(v_user,p_partner_id);
 insert into public.haven_pairs(user_one,user_two,created_by,status) values(v_one,v_two,v_user,'pending')
 on conflict(user_one,user_two) do update set created_by=case when public.haven_pairs.status='rejected' then excluded.created_by else public.haven_pairs.created_by end,status=case when public.haven_pairs.status='rejected' then 'pending' else public.haven_pairs.status end returning id into v_pair_id;
 return v_pair_id;
end $$;
create or replace function public.haven_accept_pair(p_pair_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();
begin
 if v_user is null then raise exception 'authentication_required';end if;
 update public.haven_pairs p set status='active',accepted_at=now() where p.id=p_pair_id and p.status='pending' and p.created_by<>v_user and v_user in(p.user_one,p.user_two);
 return found;
end $$;
create or replace function public.haven_set_emotion(p_pair_id uuid,p_emotion_key text,p_note text default null,p_expires_at timestamptz default null) returns public.haven_emotion_status language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_row public.haven_emotion_status;
begin
 if v_user is null then raise exception 'authentication_required';end if;
 if p_emotion_key not in('miss','thinking','close','happy','tired','calm','need_attention','need_space','love') then raise exception 'invalid_emotion';end if;
 if p_note is not null and char_length(p_note)>160 then raise exception 'note_too_long';end if;
 if not exists(select 1 from public.haven_pairs p where p.id=p_pair_id and p.status='active' and v_user in(p.user_one,p.user_two)) then raise exception 'active_pair_required';end if;
 insert into public.haven_emotion_status(pair_id,user_id,emotion_key,note,updated_at,expires_at) values(p_pair_id,v_user,p_emotion_key,nullif(trim(p_note),''),now(),p_expires_at)
 on conflict(pair_id,user_id) do update set emotion_key=excluded.emotion_key,note=excluded.note,updated_at=now(),expires_at=excluded.expires_at returning * into v_row;
 return v_row;
end $$;
create or replace function public.haven_clear_emotion(p_pair_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'authentication_required';end if;
 delete from public.haven_emotion_status s where s.pair_id=p_pair_id and s.user_id=auth.uid() and exists(select 1 from public.haven_pairs p where p.id=s.pair_id and p.status='active' and auth.uid() in(p.user_one,p.user_two));
 return found;
end $$;
create or replace function public.haven_send_emotion_event(p_pair_id uuid,p_event_type text,p_emotion_key text default null,p_message text default null) returns uuid language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_recipient uuid;v_id uuid;
begin
 if v_user is null then raise exception 'authentication_required';end if;
 if p_event_type not in('nudge','reaction') then raise exception 'invalid_event_type';end if;
 if p_emotion_key is not null and p_emotion_key not in('miss','thinking','close','happy','tired','calm','need_attention','need_space','love') then raise exception 'invalid_emotion';end if;
 if p_message is not null and char_length(p_message)>160 then raise exception 'message_too_long';end if;
 select case when p.user_one=v_user then p.user_two else p.user_one end into v_recipient from public.haven_pairs p where p.id=p_pair_id and p.status='active' and v_user in(p.user_one,p.user_two);
 if v_recipient is null then raise exception 'active_pair_required';end if;
 insert into public.haven_emotion_events(pair_id,sender_id,recipient_id,event_type,emotion_key,message) values(p_pair_id,v_user,v_recipient,p_event_type,p_emotion_key,nullif(trim(p_message),'')) returning id into v_id;
 return v_id;
end $$;
revoke all on function public.haven_create_pair_invite(uuid) from public,anon;
revoke all on function public.haven_accept_pair(uuid) from public,anon;
revoke all on function public.haven_set_emotion(uuid,text,text,timestamptz) from public,anon;
revoke all on function public.haven_clear_emotion(uuid) from public,anon;
revoke all on function public.haven_send_emotion_event(uuid,text,text,text) from public,anon;
grant execute on function public.haven_create_pair_invite(uuid) to authenticated;
grant execute on function public.haven_accept_pair(uuid) to authenticated;
grant execute on function public.haven_set_emotion(uuid,text,text,timestamptz) to authenticated;
grant execute on function public.haven_clear_emotion(uuid) to authenticated;
grant execute on function public.haven_send_emotion_event(uuid,text,text,text) to authenticated;
do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='haven_emotion_status') then alter publication supabase_realtime add table public.haven_emotion_status;end if;
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='haven_emotion_events') then alter publication supabase_realtime add table public.haven_emotion_events;end if;
end $$;
