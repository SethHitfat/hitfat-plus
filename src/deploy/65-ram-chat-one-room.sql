-- ═══════════════════════════════════════════════════════════════
--  RAMADHAN FIT 30 · ONE TEAM CHAT (24 Dec 2026)
--  Run in project ercvaagznsndvrewlvgt (HITFAT+), after 64-ram-chat.sql.
--  Safe to run again. Do not run 64 again after this one.
--
--  Seth: "tapi aku x de team wanita reply". A women's room that no woman
--  answers in promises something nobody keeps, so everyone is in one room,
--  'a', and Seth answers. What a person would rather not ask in front of the
--  team goes to HITFAT's WhatsApp ("Ask Privately" in the app).
--
--  'w' and 'm' stay allowed in the tables, for the day a women's room has
--  somebody to look after it. Nothing here uses them.
-- ═══════════════════════════════════════════════════════════════

alter table public.ram_chat_members drop constraint if exists ram_chat_members_room_check;
alter table public.ram_chat_msgs    drop constraint if exists ram_chat_msgs_room_check;
update public.ram_chat_members set room = 'a' where room <> 'a';
update public.ram_chat_msgs    set room = 'a' where room <> 'a';
alter table public.ram_chat_members add constraint ram_chat_members_room_check check (room in ('a','w','m'));
alter table public.ram_chat_msgs    add constraint ram_chat_msgs_room_check    check (room in ('a','w','m'));

-- The caller's room, or an error. p_room is what an app opened before this
-- change still sends; it no longer chooses anything.
create or replace function public.ram_chat_room(p_room text default null)
returns text language plpgsql stable security definer set search_path = public as $$
declare m public.ram_chat_members;
begin
  if auth.uid() is null then raise exception 'signin' using errcode = 'insufficient_privilege'; end if;
  if not public.ram_chat_can(auth.uid()) then raise exception 'no_access' using errcode = 'insufficient_privilege'; end if;
  select * into m from public.ram_chat_members where user_id = auth.uid();
  if m.user_id is null then raise exception 'not_joined'; end if;
  if m.banned then raise exception 'banned' using errcode = 'insufficient_privilege'; end if;
  return m.room;
end $$;

create or replace function public.ram_chat_join(p_room text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'signin' using errcode = 'insufficient_privilege'; end if;
  if not public.ram_chat_can(auth.uid()) then raise exception 'no_access' using errcode = 'insufficient_privilege'; end if;
  insert into public.ram_chat_members (user_id, room) values (auth.uid(), 'a') on conflict (user_id) do nothing;
  return public.ram_chat_hub();
end $$;

-- staff: pin, unpin, hide, unhide; remove the writer from the chat. There is no other room to move them to.
create or replace function public.ram_chat_admin(p_op text, p_msg bigint)
returns void language plpgsql security definer set search_path = public as $$
declare g public.ram_chat_msgs;
begin
  if not public.ram_chat_staff(auth.uid()) then raise exception 'staff' using errcode = 'insufficient_privilege'; end if;
  select * into g from public.ram_chat_msgs where id = p_msg;
  if g.id is null then raise exception 'not_found'; end if;
  if    p_op in ('pin','unpin')   then update public.ram_chat_msgs set pinned = (p_op = 'pin') where id = g.id;
  elsif p_op = 'hide'             then update public.ram_chat_msgs set hidden = true where id = g.id;
  elsif p_op = 'unhide'           then update public.ram_chat_msgs set hidden = false, cleared = true where id = g.id;
  elsif p_op in ('ban','unban')   then
    if public.ram_chat_staff(g.user_id) then raise exception 'staff'; end if;
    update public.ram_chat_members set banned = (p_op = 'ban') where user_id = g.user_id;
    update public.ram_chat_msgs set hidden = true where user_id = g.user_id and p_op = 'ban';
  else raise exception 'op'; end if;
end $$;

revoke all on function public.ram_chat_room(text) from public, anon, authenticated;
revoke all on function public.ram_chat_join(text), public.ram_chat_admin(text,bigint) from public, anon;
grant execute on function public.ram_chat_join(text), public.ram_chat_admin(text,bigint) to authenticated;
