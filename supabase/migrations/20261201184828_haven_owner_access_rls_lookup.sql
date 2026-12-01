create table if not exists public.haven_owner_access(user_id uuid primary key references auth.users(id) on delete cascade,created_at timestamptz not null default now());
alter table public.haven_owner_access enable row level security;
drop policy if exists haven_owner_access_select_self on public.haven_owner_access;
create policy haven_owner_access_select_self on public.haven_owner_access for select to authenticated using(user_id=(select auth.uid()));
revoke all on public.haven_owner_access from anon,authenticated;
grant select on public.haven_owner_access to authenticated;
insert into public.haven_owner_access(user_id) values('60db6a3d-c5f3-4b98-bc28-2f56a0e8a1ec') on conflict(user_id) do nothing;
revoke all on function public.haven_is_owner() from public,anon,authenticated;
