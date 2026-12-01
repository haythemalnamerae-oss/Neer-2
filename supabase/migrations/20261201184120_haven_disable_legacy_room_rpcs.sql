revoke all on function public.create_haven_room(text) from public,anon,authenticated;
revoke all on function public.join_haven_room(text,text) from public,anon,authenticated;
revoke all on function public.set_haven_presence(text,smallint) from public,anon,authenticated;
revoke all on function public.is_room_member(uuid) from public,anon,authenticated;
