-- ═══════════════════════════════════════════════════════════════
--  RAMADHAN FIT 30 · TEAM CHAT (24 Dec 2026)
--  Run in project ercvaagznsndvrewlvgt (HITFAT+), after 59-plus-sync.sql.
--  Safe to run again, until 65-ram-chat-one-room.sql has been run: that one
--  puts everybody in one room and replaces three of the functions below.
--
--  Seth: "aku nak coach tu tukar kepada chat". Two rooms, the women's team
--  ('w') and the men's ('m'), each with its own coach. A member is put in one
--  room the first time they join and cannot move themselves; staff can.
--
--  Who gets in: whoever bought the program (prog_ramfit), and staff. Staff are
--  user ids in plus_settings 'ram_chat_staff', separated by commas. They are
--  not written here: this file is public.
--      insert into plus_settings (key, value) values ('ram_chat_staff','<uuid>,<uuid>')
--      on conflict (key) do update set value = excluded.value;
--
--  No table can be read or written directly. Every call goes through a
--  function below, which checks the caller. A message carries a first name and
--  a profile photo from our own bucket, never an id or an email. Three reports
--  hide a message until staff look at it.
-- ═══════════════════════════════════════════════════════════════

create table if not exists public.ram_chat_members (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  room      text not null check (room in ('w','m')),
  seen      bigint not null default 0,
  banned    boolean not null default false,
  joined_at timestamptz not null default now()
);
create table if not exists public.ram_chat_msgs (
  id         bigint generated always as identity primary key,
  room       text not null check (room in ('w','m')),
  user_id    uuid not null references auth.users(id) on delete cascade,
  parent     bigint references public.ram_chat_msgs(id) on delete cascade,
  kind       text not null default 'text' check (kind in ('text','win','coach')),
  body       text not null check (char_length(body) between 1 and 1000),
  pinned     boolean not null default false,
  hidden     boolean not null default false,
  cleared    boolean not null default false,   -- staff looked: reports no longer hide it
  created_at timestamptz not null default now()
);
create index if not exists ram_chat_msgs_room   on public.ram_chat_msgs (room, id desc) where parent is null;
create index if not exists ram_chat_msgs_parent on public.ram_chat_msgs (parent, id);
create index if not exists ram_chat_msgs_user   on public.ram_chat_msgs (user_id, created_at desc);
create table if not exists public.ram_chat_reacts (
  msg_id  bigint not null references public.ram_chat_msgs(id) on delete cascade,
  user_id uuid   not null references auth.users(id) on delete cascade,
  emoji   text   not null,
  primary key (msg_id, user_id, emoji)
);
create table if not exists public.ram_chat_reports (
  msg_id  bigint not null references public.ram_chat_msgs(id) on delete cascade,
  user_id uuid   not null references auth.users(id) on delete cascade,
  at      timestamptz not null default now(),
  primary key (msg_id, user_id)
);
alter table public.ram_chat_members enable row level security;
alter table public.ram_chat_msgs    enable row level security;
alter table public.ram_chat_reacts  enable row level security;
alter table public.ram_chat_reports enable row level security;
revoke all on public.ram_chat_members, public.ram_chat_msgs, public.ram_chat_reacts, public.ram_chat_reports from public, anon, authenticated;

-- ── who may ──────────────────────────────────────────────────────
create or replace function public.ram_chat_staff(p uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select p is not null and exists (
    select 1 from public.plus_settings
     where key = 'ram_chat_staff' and p::text = any (string_to_array(replace(value, ' ', ''), ',')));
$$;
create or replace function public.ram_chat_can(p uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.ram_chat_staff(p) or exists (
    select 1 from public.plus_entitlements
     where user_id = p and sku = 'prog_ramfit' and (expires_at is null or expires_at > now()));
$$;
-- The caller's room, or an error. Staff may name the other one.
create or replace function public.ram_chat_room(p_room text default null)
returns text language plpgsql stable security definer set search_path = public as $$
declare m public.ram_chat_members;
begin
  if auth.uid() is null then raise exception 'signin' using errcode = 'insufficient_privilege'; end if;
  if not public.ram_chat_can(auth.uid()) then raise exception 'no_access' using errcode = 'insufficient_privilege'; end if;
  select * into m from public.ram_chat_members where user_id = auth.uid();
  if m.user_id is null then raise exception 'not_joined'; end if;
  if m.banned then raise exception 'banned' using errcode = 'insufficient_privilege'; end if;
  if p_room in ('w','m') and public.ram_chat_staff(auth.uid()) then return p_room; end if;
  return m.room;
end $$;
-- The room of a message the caller may touch.
create or replace function public.ram_chat_of(p_msg bigint)
returns public.ram_chat_msgs language plpgsql stable security definer set search_path = public as $$
declare g public.ram_chat_msgs;
begin
  perform public.ram_chat_room();
  select * into g from public.ram_chat_msgs where id = p_msg;
  if g.id is null or (not public.ram_chat_staff(auth.uid())
     and (g.room <> public.ram_chat_room() or (g.hidden and g.user_id <> auth.uid()))) then
    raise exception 'not_found';
  end if;
  return g;
end $$;

-- ── one message as the app reads it ──────────────────────────────
create or replace function public.ram_chat_row(g public.ram_chat_msgs)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', g.id, 'at', g.created_at, 'kind', g.kind, 'body', g.body, 'pin', g.pinned, 'hid', g.hidden, 'parent', g.parent,
    'mine', g.user_id = auth.uid(), 'staff', public.ram_chat_staff(g.user_id),
    'name', public.plus_lb_name(coalesce(d.data, '{}'::jsonb)),
    'ph', case when d.data->'prefs'->>'photo' ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/avatars/' then d.data->'prefs'->>'photo' end,
    'nr', (select count(*) from public.ram_chat_msgs c where c.parent = g.id and not c.hidden),
    'r', coalesce((select jsonb_agg(jsonb_build_array(x.emoji, x.n, x.me) order by x.n desc, x.emoji)
                     from (select emoji, count(*) as n, bool_or(user_id = auth.uid()) as me
                             from public.ram_chat_reacts where msg_id = g.id group by emoji) x), '[]'::jsonb),
    'rep', case when public.ram_chat_staff(auth.uid()) then (select count(*) from public.ram_chat_reports where msg_id = g.id) end)
  from (select 1) one left join public.plus_data d on d.user_id = g.user_id;
$$;

-- ── the Chat page: joined or not, how many are new ───────────────
create or replace function public.ram_chat_hub()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare m public.ram_chat_members; v_staff boolean := public.ram_chat_staff(auth.uid());
begin
  if auth.uid() is null then raise exception 'signin' using errcode = 'insufficient_privilege'; end if;
  if not public.ram_chat_can(auth.uid()) then return jsonb_build_object('ok', false, 'why', 'no_access'); end if;
  select * into m from public.ram_chat_members where user_id = auth.uid();
  if m.user_id is null then return jsonb_build_object('ok', true, 'joined', false, 'staff', v_staff); end if;
  if m.banned then return jsonb_build_object('ok', false, 'why', 'banned'); end if;
  return jsonb_build_object('ok', true, 'joined', true, 'staff', v_staff, 'room', m.room,
    'people', (select count(*) from public.ram_chat_members where room = m.room and not banned),
    'new', (select count(*) from (select 1 from public.ram_chat_msgs
             where room = m.room and parent is null and not hidden and id > m.seen and user_id <> m.user_id limit 100) t));
end $$;

create or replace function public.ram_chat_join(p_room text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'signin' using errcode = 'insufficient_privilege'; end if;
  if not public.ram_chat_can(auth.uid()) then raise exception 'no_access' using errcode = 'insufficient_privilege'; end if;
  if p_room is null or p_room not in ('w','m') then raise exception 'room'; end if;
  insert into public.ram_chat_members (user_id, room) values (auth.uid(), p_room) on conflict (user_id) do nothing;
  return public.ram_chat_hub();
end $$;

-- ── reading: newest first; older than p_before; a thread; pins; a search ──
create or replace function public.ram_chat_feed(p_room text default null, p_before bigint default null,
  p_parent bigint default null, p_pins boolean default false, p_q text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_room text := public.ram_chat_room(p_room); v_staff boolean := public.ram_chat_staff(auth.uid());
  v_q text := nullif(trim(coalesce(p_q, '')), ''); v jsonb; g public.ram_chat_msgs;
begin
  if p_parent is not null then
    g := public.ram_chat_of(p_parent);
    return jsonb_build_object('room', g.room, 'top', public.ram_chat_row(g), 'list', coalesce((
      select jsonb_agg(public.ram_chat_row(c) order by c.id) from (
        select * from public.ram_chat_msgs t where t.parent = g.id and (not t.hidden or v_staff or t.user_id = auth.uid())
         order by t.id desc limit 200) c), '[]'::jsonb));
  end if;
  select coalesce(jsonb_agg(public.ram_chat_row(t) order by t.id), '[]'::jsonb) into v from (
    select * from public.ram_chat_msgs c
     where c.room = v_room and (not c.hidden or v_staff or c.user_id = auth.uid())
       and (c.parent is null or v_q is not null)
       and (p_before is null or c.id < p_before)
       and (not coalesce(p_pins, false) or c.pinned)
       and (v_q is null or strpos(lower(c.body), lower(left(v_q, 60))) > 0)
     order by c.id desc limit 40) t;
  return jsonb_build_object('room', v_room, 'list', v, 'more', jsonb_array_length(v) = 40);
end $$;

create or replace function public.ram_chat_seen(p_id bigint)
returns void language sql security definer set search_path = public as $$
  update public.ram_chat_members set seen = greatest(seen, least(p_id, (select coalesce(max(id), 0) from public.ram_chat_msgs)))
   where user_id = auth.uid();
$$;

-- ── writing ──────────────────────────────────────────────────────
create or replace function public.ram_chat_send(p_body text, p_parent bigint default null, p_kind text default 'text', p_room text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_room text := public.ram_chat_room(p_room); v_staff boolean := public.ram_chat_staff(auth.uid());
  v_body text := trim(regexp_replace(coalesce(p_body, ''), E'\n{3,}', E'\n\n', 'g')); g public.ram_chat_msgs;
begin
  if v_body = '' or char_length(v_body) > 1000 then raise exception 'body'; end if;
  if p_kind not in ('text','win','coach') or (p_kind = 'coach' and not v_staff) then raise exception 'kind'; end if;
  if p_parent is not null then
    g := public.ram_chat_of(p_parent);
    if g.parent is not null then raise exception 'parent'; end if;   -- one level
    v_room := g.room;
  end if;
  if not v_staff then
    -- one sender at a time, so two quick taps cannot both slip under the limit
    perform pg_advisory_xact_lock(hashtextextended('ram_chat:' || auth.uid()::text, 0));
    if (select count(*) from public.ram_chat_msgs where user_id = auth.uid() and created_at > now() - interval '1 minute') >= 6
       or (select count(*) from public.ram_chat_msgs where user_id = auth.uid() and created_at > now() - interval '1 day') >= 100 then
      raise exception 'too_many';
    end if;
  end if;
  insert into public.ram_chat_msgs (room, user_id, parent, kind, body)
  values (v_room, auth.uid(), p_parent, p_kind, v_body) returning * into g;
  return public.ram_chat_row(g);
end $$;

create or replace function public.ram_chat_react(p_msg bigint, p_emoji text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare g public.ram_chat_msgs := public.ram_chat_of(p_msg);
begin
  if p_emoji is null or p_emoji not in ('❤️','🔥','💪','👏','🤲','😂') then raise exception 'emoji'; end if;
  delete from public.ram_chat_reacts where msg_id = g.id and user_id = auth.uid() and emoji = p_emoji;
  if not found then
    insert into public.ram_chat_reacts (msg_id, user_id, emoji) values (g.id, auth.uid(), p_emoji) on conflict do nothing;
  end if;
  return public.ram_chat_row(g);
end $$;

create or replace function public.ram_chat_report(p_msg bigint)
returns void language plpgsql security definer set search_path = public as $$
declare g public.ram_chat_msgs := public.ram_chat_of(p_msg);
begin
  if g.user_id = auth.uid() or public.ram_chat_staff(g.user_id) then return; end if;
  insert into public.ram_chat_reports (msg_id, user_id) values (g.id, auth.uid()) on conflict do nothing;
  if not g.cleared and (select count(*) from public.ram_chat_reports where msg_id = g.id) >= 3 then
    update public.ram_chat_msgs set hidden = true where id = g.id;
  end if;
end $$;

create or replace function public.ram_chat_delete(p_msg bigint)
returns void language plpgsql security definer set search_path = public as $$
declare g public.ram_chat_msgs := public.ram_chat_of(p_msg);
begin
  if g.user_id <> auth.uid() and not public.ram_chat_staff(auth.uid()) then raise exception 'not_yours' using errcode = 'insufficient_privilege'; end if;
  delete from public.ram_chat_msgs where id = g.id;
end $$;

-- staff: pin, unpin, hide, unhide; remove the writer from the chat; move them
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
  elsif p_op in ('ban','unban','move') then
    if public.ram_chat_staff(g.user_id) then raise exception 'staff'; end if;
    if p_op = 'move' then update public.ram_chat_members set room = case room when 'w' then 'm' else 'w' end, seen = 0 where user_id = g.user_id;
    else update public.ram_chat_members set banned = (p_op = 'ban') where user_id = g.user_id;
         update public.ram_chat_msgs set hidden = true where user_id = g.user_id and p_op = 'ban'; end if;
  else raise exception 'op'; end if;
end $$;

-- ── only signed-in people, and only the doors ────────────────────
revoke all on function public.ram_chat_staff(uuid), public.ram_chat_can(uuid), public.ram_chat_room(text), public.ram_chat_of(bigint),
  public.ram_chat_row(public.ram_chat_msgs) from public, anon, authenticated;
revoke all on function public.ram_chat_hub(), public.ram_chat_join(text), public.ram_chat_feed(text,bigint,bigint,boolean,text), public.ram_chat_seen(bigint),
  public.ram_chat_send(text,bigint,text,text), public.ram_chat_react(bigint,text), public.ram_chat_report(bigint), public.ram_chat_delete(bigint), public.ram_chat_admin(text,bigint) from public, anon;
grant execute on function public.ram_chat_hub(), public.ram_chat_join(text), public.ram_chat_feed(text,bigint,bigint,boolean,text), public.ram_chat_seen(bigint),
  public.ram_chat_send(text,bigint,text,text), public.ram_chat_react(bigint,text), public.ram_chat_report(bigint), public.ram_chat_delete(bigint), public.ram_chat_admin(text,bigint) to authenticated;
