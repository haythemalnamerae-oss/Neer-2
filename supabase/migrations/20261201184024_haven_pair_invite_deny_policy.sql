drop policy if exists haven_pair_invites_deny_all on public.haven_pair_invites;
create policy haven_pair_invites_deny_all on public.haven_pair_invites for all to authenticated using(false) with check(false);
revoke all on public.haven_pair_invites from anon,authenticated;
