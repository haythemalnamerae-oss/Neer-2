create table if not exists public.haven_pair_invites(
 id uuid primary key default gen_random_uuid(),code_hash text not null unique,
 created_by uuid not null references auth.users(id) on delete cascade,
 accepted_by uuid references auth.users(id) on delete set null,
 pair_id uuid references public.haven_pairs(id) on delete cascade,
 expires_at timestamptz not null default(now()+interval '48 hours'),
 accepted_at timestamptz,created_at timestamptz not null default now(),
 constraint haven_pair_invite_not_self check(accepted_by is null or accepted_by<>created_by)
);
create index if not exists haven_pair_invites_creator_idx on public.haven_pair_invites(created_by,created_at desc);
alter table public.haven_pair_invites enable row level security;
revoke all on public.haven_pair_invites from anon,authenticated;
drop policy if exists haven_pairs_select_participant on public.haven_pairs;
create policy haven_pairs_select_participant on public.haven_pairs for select to authenticated using((select auth.uid()) in(user_one,user_two));
create or replace function public.haven_create_pair_invite_code() returns text language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_code text;v_hash text;
begin
 if v_user is null then raise exception 'authentication_required';end if;
 if exists(select 1 from public.haven_pairs p where p.status='active' and v_user in(p.user_one,p.user_two)) then raise exception 'already_paired';end if;
 v_code:=upper(encode(extensions.gen_random_bytes(5),'hex'));v_hash:=encode(extensions.digest(v_code,'sha256'),'hex');
 insert into public.haven_pair_invites(code_hash,created_by) values(v_hash,v_user);
 return v_code;
end $$;
create or replace function public.haven_accept_pair_invite(p_code text) returns uuid language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();v_inv public.haven_pair_invites;v_pair uuid;v_one uuid;v_two uuid;
begin
 if v_user is null then raise exception 'authentication_required';end if;
 if p_code is null or p_code !~ '^[A-Fa-f0-9]{10}$' then raise exception 'invalid_invite_code';end if;
 select * into v_inv from public.haven_pair_invites where code_hash=encode(extensions.digest(upper(p_code),'sha256'),'hex') and accepted_at is null and expires_at>now() for update;
 if not found then raise exception 'invite_invalid_or_expired';end if;
 if v_inv.created_by=v_user then raise exception 'cannot_accept_own_invite';end if;
 if exists(select 1 from public.haven_pairs p where p.status='active' and (v_user in(p.user_one,p.user_two) or v_inv.created_by in(p.user_one,p.user_two))) then raise exception 'one_active_pair_per_user';end if;
 v_one:=least(v_inv.created_by,v_user);v_two:=greatest(v_inv.created_by,v_user);
 insert into public.haven_pairs(user_one,user_two,created_by,status,accepted_at) values(v_one,v_two,v_inv.created_by,'active',now()) returning id into v_pair;
 update public.haven_pair_invites set accepted_by=v_user,pair_id=v_pair,accepted_at=now() where id=v_inv.id;
 return v_pair;
end $$;
create or replace function public.haven_accept_pair(p_pair_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
declare v_user uuid:=auth.uid();
begin
 if v_user is null then raise exception 'authentication_required';end if;
 update public.haven_pairs p set status='active',accepted_at=now() where p.id=p_pair_id and p.status='pending' and p.created_by<>v_user and v_user in(p.user_one,p.user_two);
 return found;
end $$;
revoke all on function public.haven_create_pair_invite_code() from public,anon;
revoke all on function public.haven_accept_pair_invite(text) from public,anon;
revoke all on function public.haven_accept_pair(uuid) from public,anon;
grant execute on function public.haven_create_pair_invite_code() to authenticated;
grant execute on function public.haven_accept_pair_invite(text) to authenticated;
grant execute on function public.haven_accept_pair(uuid) to authenticated;
