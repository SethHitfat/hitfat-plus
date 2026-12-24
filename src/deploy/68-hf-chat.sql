-- ═══════════════════════════════════════════════════════════════
--  HITFAT+ TEAM CHAT · THE APP'S OWN ROOM (24 Dec 2026)
--  Run in project ercvaagznsndvrewlvgt (HITFAT+), after 64, 65 and 67.
--  Safe to run again. Do not run 64, 65 or 67 again after this one.
--
--  Seth: "chat dekat yang home tak ada ke? Yang official." → "Bina chat di
--  Home". A second room, 'h', beside RAMADHAN FIT 30's 'a'. One person can be
--  in both; each has its own people, messages, notifications switch and
--  question of the day. A day somebody trained is written once and shows in
--  every room they are in. Removing a person removes them from both.
--
--  'h' is closed to everybody but staff until Seth opens it:
--      insert into plus_settings (key, value) values ('hf_chat_open','all')
--      on conflict (key) do update set value = excluded.value;
--  and in the app HFC_LIVE (hfchat.js). Until then no question is posted by itself.
--
--  An app opened before this change names no room, and gets 'a' as before.
-- ═══════════════════════════════════════════════════════════════

alter table public.ram_chat_members drop constraint if exists ram_chat_members_room_check;
alter table public.ram_chat_msgs    drop constraint if exists ram_chat_msgs_room_check;
alter table public.ram_chat_members add constraint ram_chat_members_room_check check (room in ('a','h','w','m'));
alter table public.ram_chat_msgs    add constraint ram_chat_msgs_room_check    check (room in ('a','h','w','m'));
alter table public.ram_chat_members drop constraint if exists ram_chat_members_pkey;
alter table public.ram_chat_members add constraint ram_chat_members_pkey primary key (user_id, room);

-- the ones that take a room now; the old forms would make a call ambiguous
drop function if exists public.ram_chat_hub();
drop function if exists public.ram_chat_team();
drop function if exists public.ram_chat_done(text);
drop function if exists public.ram_chat_cheer(bigint);
drop function if exists public.ram_chat_push(boolean);
drop function if exists public.ram_chat_ask(int);
drop function if exists public.ram_chat_ask_put(int);
drop function if exists public.ram_chat_trained();
drop function if exists public.ram_chat_tell(uuid[],text,text,text,text);
drop function if exists public.ram_chat_can(uuid);

-- ── who may ──────────────────────────────────────────────────────
create or replace function public.ram_chat_open()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.plus_settings where key = 'hf_chat_open' and value = 'all');
$$;
create or replace function public.ram_chat_can(p uuid, p_room text)
returns boolean language sql stable security definer set search_path = public as $$
  select p is not null and (public.ram_chat_staff(p) or case when p_room = 'h' then public.ram_chat_open() else exists (
    select 1 from public.plus_entitlements
     where user_id = p and sku = 'prog_ramfit' and (expires_at is null or expires_at > now())) end);
$$;
create or replace function public.ram_chat_banned(p uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.ram_chat_members where user_id = p and banned);
$$;
-- The room asked for, if the caller is in it; or an error. No name means 'a'.
create or replace function public.ram_chat_room(p_room text default null)
returns text language plpgsql stable security definer set search_path = public as $$
declare v_room text := case p_room when 'h' then 'h' else 'a' end;
begin
  if auth.uid() is null then raise exception 'signin' using errcode = 'insufficient_privilege'; end if;
  if not public.ram_chat_can(auth.uid(), v_room) then raise exception 'no_access' using errcode = 'insufficient_privilege'; end if;
  if public.ram_chat_banned(auth.uid()) then raise exception 'banned' using errcode = 'insufficient_privilege'; end if;
  if not exists (select 1 from public.ram_chat_members where user_id = auth.uid() and room = v_room) then raise exception 'not_joined'; end if;
  return v_room;
end $$;
-- A message the caller may touch: only in a room they are in, and nothing says that others exist.
create or replace function public.ram_chat_of(p_msg bigint)
returns public.ram_chat_msgs language plpgsql stable security definer set search_path = public as $$
declare g public.ram_chat_msgs; v_staff boolean := public.ram_chat_staff(auth.uid());
begin
  if auth.uid() is null then raise exception 'signin' using errcode = 'insufficient_privilege'; end if;
  if public.ram_chat_banned(auth.uid()) then raise exception 'banned' using errcode = 'insufficient_privilege'; end if;
  select * into g from public.ram_chat_msgs where id = p_msg;
  if g.id is null or not public.ram_chat_can(auth.uid(), g.room)
     or not exists (select 1 from public.ram_chat_members where user_id = auth.uid() and room = g.room)
     or (g.hidden and not v_staff and g.user_id <> auth.uid()) then
    raise exception 'not_found';
  end if;
  return g;
end $$;

-- ── a word to somebody's phone, by the room's own switch ─────────
create or replace function public.ram_chat_tell(p_users uuid[], p_title text, p_body text, p_go text, p_tag text, p_room text)
returns void language plpgsql security definer set search_path = public as $$
declare k text; u jsonb;
begin
  if public.ram_chat_quiet() then return; end if;
  select jsonb_agg(m.user_id::text) into u from public.ram_chat_members m
   where m.user_id = any (p_users) and m.room = p_room and m.push and not m.banned;
  select value into k from public.plus_settings where key = 'push_cron_key';
  if u is null or k is null then return; end if;
  perform net.http_post(
    url     := 'https://ercvaagznsndvrewlvgt.supabase.co/functions/v1/plus-push?action=notify&key=' || k,
    headers := '{"Content-Type":"application/json"}'::jsonb,
    body    := jsonb_build_object('users', u, 'title', p_title, 'body', left(p_body, 120), 'url', '/?go=' || p_go,
                                  'tag', p_tag, 'icon', '/img/mascot/push/streak.png'),
    timeout_milliseconds := 10000);
exception when others then
  raise warning 'ram chat push failed: %', sqlerrm;
end $$;

-- ── cheers ───────────────────────────────────────────────────────
create or replace function public.ram_chat_trained(p_room text)
returns setof public.ram_chat_days language sql stable security definer set search_path = public as $$
  select distinct on (d.user_id) d.* from public.ram_chat_days d
    join public.ram_chat_members m on m.user_id = d.user_id and m.room = p_room and not m.banned
   where d.at > now() - interval '24 hours' order by d.user_id, d.at desc;
$$;
create or replace function public.ram_chat_team(p_room text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_room text := public.ram_chat_room(p_room);
begin
  return jsonb_build_object(
    'list', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'name', public.ram_chat_name(t.user_id), 'ph', public.ram_chat_photo(t.user_id),
                'key', t.key, 'at', t.at, 'on', t.mine, 'n', t.n) order by t.at desc)
              from (select d.*, exists (select 1 from public.ram_chat_cheers c where c.day_id = d.id and c.user_id = auth.uid()) as mine,
                           (select count(*) from public.ram_chat_cheers c where c.day_id = d.id) as n
                      from public.ram_chat_trained(v_room) d where d.user_id <> auth.uid() order by d.at desc limit 100) t), '[]'::jsonb),
    'me', (select jsonb_build_object('key', d.key, 'at', d.at,
                'n', (select count(*) from public.ram_chat_cheers c where c.day_id = d.id),
                'who', coalesce((select jsonb_agg(public.ram_chat_name(c.user_id)) from (select user_id from public.ram_chat_cheers where day_id = d.id order by at desc limit 3) c), '[]'::jsonb))
             from public.ram_chat_trained(v_room) d where d.user_id = auth.uid()));
end $$;
create or replace function public.ram_chat_done(p_key text default '', p_room text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform public.ram_chat_room(p_room);
  insert into public.ram_chat_days (user_id, day, key)
  values (auth.uid(), (now() at time zone 'Asia/Kuala_Lumpur')::date, case when p_key ~ '^[A-Za-z0-9]{1,14}$' then p_key else '' end)
  on conflict (user_id, day) do nothing;
  return public.ram_chat_team(p_room);
end $$;
create or replace function public.ram_chat_cheer(p_id bigint default null, p_room text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_room text := public.ram_chat_room(p_room); d record; v_n int; v_me text := public.ram_chat_name(auth.uid()); v_hit boolean := false;
begin
  for d in select * from public.ram_chat_trained(v_room) t where t.user_id <> auth.uid() and (p_id is null or t.id = p_id) order by t.at desc limit 100 loop
    v_hit := true;
    insert into public.ram_chat_cheers (day_id, user_id) values (d.id, auth.uid()) on conflict do nothing;
    if not found then continue; end if;
    select count(*) into v_n from public.ram_chat_cheers where day_id = d.id;
    if v_n in (1, 5, 15, 40) then
      perform public.ram_chat_tell(array[d.user_id],
        case when v_n = 1 then v_me || ' beri awak Cheer 🔥' else v_n || ' orang beri awak Cheer 🔥' end,
        'Team nampak awak dah siap berlatih. Buka dan cheer mereka balik.', case v_room when 'h' then 'hfcheer' else 'ramcheer' end, 'ram-cheer-' || v_room, v_room);
    end if;
  end loop;
  if p_id is not null and not v_hit then raise exception 'not_found'; end if;
  return public.ram_chat_team(p_room);
end $$;
create or replace function public.ram_chat_push(p_on boolean, p_room text default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_room text := public.ram_chat_room(p_room);
begin
  update public.ram_chat_members set push = coalesce(p_on, true) where user_id = auth.uid() and room = v_room;
  return coalesce(p_on, true);
end $$;

-- ── the question of the day. 'h' goes round its sixty: 1000 to 1059 ──
insert into public.ram_chat_asks (k, body) values
  (1000,'Apa khabar badan awak hari ini, dalam satu perkataan?'),
  (1001,'Awak lebih suka berlatih pagi, petang atau malam? Kenapa?'),
  (1002,'Lagu apa yang selalu buat awak bersemangat masa bersenam?'),
  (1003,'Gerakan apa yang awak paling suka, dan mana yang awak selalu nak elak?'),
  (1004,'Apa sarapan awak pagi ini?'),
  (1005,'Siapa yang awak nak ajak berlatih sama minggu ini?'),
  (1006,'Apa satu perkara kecil yang awak bangga minggu ini?'),
  (1007,'Kalau ada 10 minit saja hari ini, awak buat apa?'),
  (1008,'Air apa yang awak minum paling banyak hari ini?'),
  (1009,'Di mana tempat berjalan kaki kegemaran awak?'),
  (1010,'Alasan apa yang paling selalu datang bila awak malas?'),
  (1011,'Apa yang buat awak mula bersenam dulu?'),
  (1012,'Lauk rumah apa yang awak tak pernah jemu?'),
  (1013,'Berapa jam awak tidur malam tadi?'),
  (1014,'Sayur apa yang semua orang di rumah awak akan makan?'),
  (1015,'Kasut sukan awak sekarang, dah berapa lama awak pakai?'),
  (1016,'Kopi, teh atau air kosong saja?'),
  (1017,'Apa satu tabiat yang awak nak cuba minggu ini?'),
  (1018,'Kalau bersenam di rumah, di mana sudut awak?'),
  (1019,'Hari apa yang paling susah untuk awak berlatih?'),
  (1020,'Apa nasihat yang awak nak beri kepada orang yang baru mula?'),
  (1021,'Buah apa yang ada di rumah awak sekarang?'),
  (1022,'Awak lebih suka latihan pendek tapi laju, atau panjang tapi perlahan?'),
  (1023,'Siapa yang paling banyak beri awak semangat?'),
  (1024,'Apa yang awak buat bila badan rasa sengal esoknya?'),
  (1025,'Makanan apa yang awak masak paling sedap?'),
  (1026,'Hujung minggu ini awak nak rehat atau bergerak? Buat apa?'),
  (1027,'Apa perkara pertama yang awak buat selepas bangun tidur?'),
  (1028,'Kalau boleh cuba satu sukan baru, awak pilih apa?'),
  (1029,'Apa yang temankan awak masa bersenam: lagu, podcast atau senyap?'),
  (1030,'Snek apa yang selalu ada dalam beg atau laci awak?'),
  (1031,'Bila kali terakhir awak rasa betul-betul bertenaga?'),
  (1032,'Awak naik tangga atau lif hari ini? Jujur saja 😄'),
  (1033,'Gerakan apa yang dah rasa lebih mudah berbanding bulan lepas?'),
  (1034,'Apa yang awak nak anak atau keluarga awak nampak daripada awak?'),
  (1035,'Kalau malas masak, apa pilihan awak yang masih sihat?'),
  (1036,'Pukul berapa awak tidur malam ini? Tulis di sini, team jadi saksi.'),
  (1037,'Apa satu perkara yang awak akan kata kepada diri awak setahun lepas?'),
  (1038,'Bersenam seorang diri atau berkumpulan, mana awak pilih?'),
  (1039,'Apa yang awak nak siapkan sebelum hari ini tamat?'),
  (1040,'Tempat paling cantik yang awak pernah berjalan atau berlari?'),
  (1041,'Apa yang selalu buat awak ketawa bila dah penat?'),
  (1042,'Kalau ada satu alat senaman saja di rumah, awak pilih apa?'),
  (1043,'Nasi, mi atau roti? Pilih satu saja.'),
  (1044,'Apa cara awak kembali semula bila dah berhenti seminggu?'),
  (1045,'Apa warna baju sukan kegemaran awak?'),
  (1046,'Berapa gelas air awak setakat ini hari ini?'),
  (1047,'Siapa dalam team ini yang awak nak ucap terima kasih?'),
  (1048,'Apa yang awak belajar tentang badan awak bulan ini?'),
  (1049,'Kalau hari ini hari rehat, macam mana awak berehat?'),
  (1050,'Protein apa yang paling senang awak dapat setiap hari?'),
  (1051,'Apa yang awak paling tunggu minggu ini?'),
  (1052,'Awak kira langkah atau tidak? Berapa hari ini?'),
  (1053,'Resipi mudah apa yang awak boleh kongsi dalam satu ayat?'),
  (1054,'Bila stres, apa yang paling membantu awak?'),
  (1055,'Apa satu perkara yang awak dah tak tangguh lagi?'),
  (1056,'Latihan paling mencabar yang awak pernah buat di sini?'),
  (1057,'Kalau boleh ulang hari ini, apa yang awak buat lain?'),
  (1058,'Apa rancangan awak untuk bergerak esok?'),
  (1059,'Satu perkataan untuk minggu awak setakat ini?')
on conflict (k) do update set body = excluded.body;
create or replace function public.ram_chat_ask_h()
returns int language sql stable set search_path = public as $$
  select 1000 + ((now() at time zone 'Asia/Kuala_Lumpur')::date - date '2026-01-01') % 60;
$$;
create or replace function public.ram_chat_ask_put(p_k int, p_room text)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_who uuid; v_body text; v_id bigint; d date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
  perform pg_advisory_xact_lock(hashtextextended('ram_chat:ask:' || p_room, 0));
  select body into v_body from public.ram_chat_asks where k = p_k;
  select user_id into v_who from public.ram_chat_members where room = p_room and public.ram_chat_staff(user_id) and not banned order by joined_at limit 1;
  if v_body is null or v_who is null
     or exists (select 1 from public.ram_chat_msgs where room = p_room and kind = 'ask' and (created_at at time zone 'Asia/Kuala_Lumpur')::date = d) then return null; end if;
  insert into public.ram_chat_msgs (room, user_id, kind, body) values (p_room, v_who, 'ask', v_body) returning id into v_id;
  return v_id;
end $$;
create or replace function public.ram_chat_ask_today()
returns bigint language plpgsql security definer set search_path = public as $$
declare v_day1 date := '2027-02-08'; v text;
begin
  select value into v from public.plus_settings where key = 'ram_chat_day1';
  if v ~ '^\d{4}-\d\d-\d\d$' then v_day1 := v::date; end if;
  if public.ram_chat_open() then perform public.ram_chat_ask_put(public.ram_chat_ask_h(), 'h'); end if;
  return public.ram_chat_ask_put((now() at time zone 'Asia/Kuala_Lumpur')::date - v_day1, 'a');
end $$;
create or replace function public.ram_chat_ask(p_k int default null, p_room text default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_room text := public.ram_chat_room(p_room);
begin
  if not public.ram_chat_staff(auth.uid()) then raise exception 'staff' using errcode = 'insufficient_privilege'; end if;
  return public.ram_chat_ask_put(case v_room when 'h' then public.ram_chat_ask_h() else p_k end, v_room) is not null;
end $$;

-- ── the Chat page and the card on Home ───────────────────────────
create or replace function public.ram_chat_hub(p_room text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare m public.ram_chat_members; v_staff boolean := public.ram_chat_staff(auth.uid()); v_room text := case p_room when 'h' then 'h' else 'a' end;
begin
  if auth.uid() is null then raise exception 'signin' using errcode = 'insufficient_privilege'; end if;
  if not public.ram_chat_can(auth.uid(), v_room) then return jsonb_build_object('ok', false, 'why', 'no_access'); end if;
  if public.ram_chat_banned(auth.uid()) then return jsonb_build_object('ok', false, 'why', 'banned'); end if;
  select * into m from public.ram_chat_members where user_id = auth.uid() and room = v_room;
  if m.user_id is null then return jsonb_build_object('ok', true, 'joined', false, 'staff', v_staff); end if;
  return jsonb_build_object('ok', true, 'joined', true, 'staff', v_staff, 'room', m.room, 'push', m.push,
    'people', (select count(*) from public.ram_chat_members where room = m.room and not banned),
    'new', (select count(*) from (select 1 from public.ram_chat_msgs
             where room = m.room and parent is null and not hidden and id > m.seen and user_id <> m.user_id limit 100) t),
    'ask', (select jsonb_build_object('id', g.id, 'body', g.body, 'n', (select count(*) from public.ram_chat_msgs c where c.parent = g.id and not c.hidden),
                     'did', exists (select 1 from public.ram_chat_msgs c where c.parent = g.id and c.user_id = m.user_id))
              from public.ram_chat_msgs g where g.room = m.room and g.kind = 'ask' and not g.hidden and g.created_at > now() - interval '30 hours' order by g.id desc limit 1),
    'cheer', (select jsonb_build_object(
                'n', count(*) filter (where d.user_id <> m.user_id),
                'left', count(*) filter (where d.user_id <> m.user_id and not exists (select 1 from public.ram_chat_cheers c where c.day_id = d.id and c.user_id = m.user_id)),
                'got', coalesce(max((select count(*) from public.ram_chat_cheers c where c.day_id = d.id)) filter (where d.user_id = m.user_id), 0))
                from public.ram_chat_trained(m.room) d));
end $$;
create or replace function public.ram_chat_join(p_room text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_room text := case p_room when 'h' then 'h' else 'a' end;
begin
  if auth.uid() is null then raise exception 'signin' using errcode = 'insufficient_privilege'; end if;
  if not public.ram_chat_can(auth.uid(), v_room) then raise exception 'no_access' using errcode = 'insufficient_privilege'; end if;
  if public.ram_chat_banned(auth.uid()) then raise exception 'banned' using errcode = 'insufficient_privilege'; end if;
  insert into public.ram_chat_members (user_id, room) values (auth.uid(), v_room) on conflict (user_id, room) do nothing;
  return public.ram_chat_hub(v_room);
end $$;
create or replace function public.ram_chat_seen(p_id bigint)
returns void language sql security definer set search_path = public as $$
  update public.ram_chat_members m set seen = greatest(m.seen, g.id) from public.ram_chat_msgs g
   where g.id = p_id and m.user_id = auth.uid() and m.room = g.room;
$$;

-- ── reading and writing: a thread's room is its first message's ───
create or replace function public.ram_chat_feed(p_room text default null, p_before bigint default null,
  p_parent bigint default null, p_pins boolean default false, p_q text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_room text := case when p_parent is null then public.ram_chat_room(p_room) end; v_staff boolean := public.ram_chat_staff(auth.uid());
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
create or replace function public.ram_chat_send(p_body text, p_parent bigint default null, p_kind text default 'text', p_room text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_room text := case when p_parent is null then public.ram_chat_room(p_room) end; v_staff boolean := public.ram_chat_staff(auth.uid());
  v_body text := trim(regexp_replace(coalesce(p_body, ''), E'\n{3,}', E'\n\n', 'g')); g public.ram_chat_msgs; t public.ram_chat_msgs; v_to uuid[]; v_at text[];
begin
  if v_body = '' or char_length(v_body) > 1000 then raise exception 'body'; end if;
  if p_kind not in ('text','win','coach','ask') or (p_kind in ('coach','ask') and not v_staff) then raise exception 'kind'; end if;
  if p_parent is not null then
    t := public.ram_chat_of(p_parent);
    if t.parent is not null or p_kind = 'ask' then raise exception 'parent'; end if;   -- one level
    v_room := t.room;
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
  if p_parent is not null then
    -- the writer of the message (not of a question or a notice: those get many
    -- answers), and whoever wrote in this thread and is named with @
    select array_agg(lower(x[1])) into v_at from regexp_matches(v_body, '@([^\s@.,!?:;]{2,20})', 'g') x;
    select array_agg(u) into v_to from (
      select t.user_id as u where t.kind not in ('ask','coach') and t.user_id <> auth.uid()
      union
      select c.user_id from public.ram_chat_msgs c where c.parent = t.id and c.user_id <> auth.uid() and v_at is not null
         and lower(public.plus_lb_name(coalesce((select data from public.plus_data where user_id = c.user_id), '{}'::jsonb))) = any (v_at)
      limit 5) q;
    if v_to is not null then
      perform public.ram_chat_tell(v_to, public.ram_chat_name(auth.uid()) || ' balas awak 💬', v_body, case v_room when 'h' then 'hft' else 'ramt' end || t.id, 'ram-t-' || t.id, v_room);
    end if;
  end if;
  return public.ram_chat_row(g);
end $$;

-- ── only signed-in people, and only the doors ────────────────────
revoke all on function public.ram_chat_open(), public.ram_chat_can(uuid,text), public.ram_chat_banned(uuid), public.ram_chat_room(text), public.ram_chat_of(bigint),
  public.ram_chat_tell(uuid[],text,text,text,text,text), public.ram_chat_trained(text), public.ram_chat_ask_h(), public.ram_chat_ask_put(int,text), public.ram_chat_ask_today() from public, anon, authenticated;
revoke all on function public.ram_chat_feed(text,bigint,bigint,boolean,text), public.ram_chat_hub(text), public.ram_chat_join(text), public.ram_chat_team(text), public.ram_chat_done(text,text), public.ram_chat_cheer(bigint,text),
  public.ram_chat_push(boolean,text), public.ram_chat_ask(int,text), public.ram_chat_seen(bigint), public.ram_chat_send(text,bigint,text,text) from public, anon;
grant execute on function public.ram_chat_feed(text,bigint,bigint,boolean,text), public.ram_chat_hub(text), public.ram_chat_join(text), public.ram_chat_team(text), public.ram_chat_done(text,text), public.ram_chat_cheer(bigint,text),
  public.ram_chat_push(boolean,text), public.ram_chat_ask(int,text), public.ram_chat_seen(bigint), public.ram_chat_send(text,bigint,text,text) to authenticated;
