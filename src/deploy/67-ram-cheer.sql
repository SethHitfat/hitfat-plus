-- ═══════════════════════════════════════════════════════════════
--  RAMADHAN FIT 30 · CHEERS, THE QUESTION OF THE DAY, NOTIFICATIONS (24 Dec 2026)
--  Run in project ercvaagznsndvrewlvgt (HITFAT+), after 65-ram-chat-one-room.sql.
--  Safe to run again. Do not run 64 or 65 again after this one.
--
--  Seth asked how Ladder keeps its chat alive. There the members do it, not
--  the coach: they cheer each other after a workout and answer a question.
--
--  CHEERS     whoever finished a session is on the team's list for 24 hours
--             (a session after terawih is still there at sahur). One cheer
--             from one person for one day's session.
--  QUESTION   one a day at 5 pm Malaysia time, the slow hours before iftar,
--             from two weeks before day 1 to day 30. It is an ordinary message
--             of kind 'ask' from the first staff member in the chat; answers
--             are its replies. Day 1 is plus_settings 'ram_chat_day1' (put the
--             announced date there if it differs), else 2027-02-08.
--  PUSH       through plus-push ?action=notify, as the sale alert does: a reply
--             to what you wrote, your @name in a thread you are in, and the 1st,
--             5th, 15th and 40th cheer of a session. Nothing from 00:30 to 04:30.
--             A failed push never stops a message or a cheer.
-- ═══════════════════════════════════════════════════════════════

alter table public.ram_chat_members add column if not exists push boolean not null default true;
alter table public.ram_chat_msgs drop constraint if exists ram_chat_msgs_kind_check;
alter table public.ram_chat_msgs add constraint ram_chat_msgs_kind_check check (kind in ('text','win','coach','ask'));

create table if not exists public.ram_chat_days (
  id      bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null,
  key     text not null default '' check (key ~ '^[A-Za-z0-9]{0,14}$'),   -- which session; the app has its name
  at      timestamptz not null default now(),
  unique (user_id, day)
);
create index if not exists ram_chat_days_at on public.ram_chat_days (at desc);
create table if not exists public.ram_chat_cheers (
  day_id  bigint not null references public.ram_chat_days(id) on delete cascade,
  user_id uuid   not null references auth.users(id) on delete cascade,
  at      timestamptz not null default now(),
  primary key (day_id, user_id)
);
create table if not exists public.ram_chat_asks (k int primary key, body text not null);
alter table public.ram_chat_days   enable row level security;
alter table public.ram_chat_cheers enable row level security;
alter table public.ram_chat_asks   enable row level security;
revoke all on public.ram_chat_days, public.ram_chat_cheers, public.ram_chat_asks from public, anon, authenticated;

-- ── a word to somebody's phone ───────────────────────────────────
create or replace function public.ram_chat_name(p uuid)
returns text language sql stable security definer set search_path = public as $$
  select case when public.ram_chat_staff(p) then 'Coach ' else '' end ||
         public.plus_lb_name(coalesce((select data from public.plus_data where user_id = p), '{}'::jsonb));
$$;
create or replace function public.ram_chat_quiet(p timestamptz default now())
returns boolean language sql immutable as $$
  select (p at time zone 'Asia/Kuala_Lumpur')::time between time '00:30' and time '04:30';
$$;
create or replace function public.ram_chat_tell(p_users uuid[], p_title text, p_body text, p_go text, p_tag text)
returns void language plpgsql security definer set search_path = public as $$
declare k text; u jsonb;
begin
  if public.ram_chat_quiet() then return; end if;
  select jsonb_agg(m.user_id::text) into u from public.ram_chat_members m
   where m.user_id = any (p_users) and m.push and not m.banned;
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
-- the last session of each member in the last 24 hours
create or replace function public.ram_chat_trained()
returns setof public.ram_chat_days language sql stable security definer set search_path = public as $$
  select distinct on (d.user_id) d.* from public.ram_chat_days d
    join public.ram_chat_members m on m.user_id = d.user_id and not m.banned
   where d.at > now() - interval '24 hours' order by d.user_id, d.at desc;
$$;
create or replace function public.ram_chat_photo(p uuid)
returns text language sql stable security definer set search_path = public as $$
  select data->'prefs'->>'photo' from public.plus_data where user_id = p
     and data->'prefs'->>'photo' ~ '^https://[a-z0-9]+\.supabase\.co/storage/v1/object/public/avatars/';
$$;
create or replace function public.ram_chat_team()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform public.ram_chat_room();
  return jsonb_build_object(
    'list', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'name', public.ram_chat_name(t.user_id), 'ph', public.ram_chat_photo(t.user_id),
                'key', t.key, 'at', t.at, 'on', t.mine, 'n', t.n) order by t.at desc)
              from (select d.*, exists (select 1 from public.ram_chat_cheers c where c.day_id = d.id and c.user_id = auth.uid()) as mine,
                           (select count(*) from public.ram_chat_cheers c where c.day_id = d.id) as n
                      from public.ram_chat_trained() d where d.user_id <> auth.uid() order by d.at desc limit 100) t), '[]'::jsonb),
    'me', (select jsonb_build_object('key', d.key, 'at', d.at,
                'n', (select count(*) from public.ram_chat_cheers c where c.day_id = d.id),
                'who', coalesce((select jsonb_agg(public.ram_chat_name(c.user_id)) from (select user_id from public.ram_chat_cheers where day_id = d.id order by at desc limit 3) c), '[]'::jsonb))
             from public.ram_chat_trained() d where d.user_id = auth.uid()));
end $$;
-- "I finished": today in Malaysia, once a day
create or replace function public.ram_chat_done(p_key text default '')
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  perform public.ram_chat_room();
  insert into public.ram_chat_days (user_id, day, key)
  values (auth.uid(), (now() at time zone 'Asia/Kuala_Lumpur')::date, case when p_key ~ '^[A-Za-z0-9]{1,14}$' then p_key else '' end)
  on conflict (user_id, day) do nothing;
  return public.ram_chat_team();
end $$;
-- one of them, or (null) everyone on the list
create or replace function public.ram_chat_cheer(p_id bigint default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d record; v_n int; v_me text := public.ram_chat_name(auth.uid()); v_hit boolean := false;
begin
  perform public.ram_chat_room();
  for d in select * from public.ram_chat_trained() t where t.user_id <> auth.uid() and (p_id is null or t.id = p_id) order by t.at desc limit 100 loop
    v_hit := true;
    insert into public.ram_chat_cheers (day_id, user_id) values (d.id, auth.uid()) on conflict do nothing;
    if not found then continue; end if;
    select count(*) into v_n from public.ram_chat_cheers where day_id = d.id;
    if v_n in (1, 5, 15, 40) then
      perform public.ram_chat_tell(array[d.user_id],
        case when v_n = 1 then v_me || ' beri awak Cheer 🔥' else v_n || ' orang beri awak Cheer 🔥' end,
        'Team nampak awak dah siap berlatih. Buka dan cheer mereka balik.', 'ramcheer', 'ram-cheer');
    end if;
  end loop;
  if p_id is not null and not v_hit then raise exception 'not_found'; end if;
  return public.ram_chat_team();
end $$;

-- ── notifications on or off, for the chat alone ──────────────────
create or replace function public.ram_chat_push(p_on boolean)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform public.ram_chat_room();
  update public.ram_chat_members set push = coalesce(p_on, true) where user_id = auth.uid();
  return coalesce(p_on, true);
end $$;

-- ── the question of the day ──────────────────────────────────────
insert into public.ram_chat_asks (k, body) values
  (-14,'Selamat datang! Siapa nama awak, dari mana, dan apa satu sebab awak masuk program ini?'),
  (-13,'Awak orang pagi atau orang malam?'),
  (-12,'Bila kali terakhir awak bersenam? Jujur saja, tiada siapa marah 😄'),
  (-11,'Air manis apa yang paling susah awak nak tinggalkan?'),
  (-10,'Siapa di rumah yang awak nak ajak bergerak sama?'),
  (-9,'Apa yang temankan awak masa bersenam: lagu, podcast atau senyap saja?'),
  (-8,'Kalau dulu awak pernah berhenti separuh jalan, apa puncanya?'),
  (-7,'Seminggu Prep dah lepas. Gerakan mana yang paling mencabar?'),
  (-6,'Sahur yang awak paling ingat masa kecil, siapa yang masak?'),
  (-5,'Ramadhan nanti, awak nak berlatih sebelum berbuka atau selepas?'),
  (-4,'Juadah bazar apa yang awak dah mula rindu?'),
  (-3,'Satu tabiat Ramadhan tahun lepas yang awak nak buat lagi?'),
  (-2,'Untuk sahur, apa yang wajib ada dalam peti ais awak?'),
  (-1,'Tak lama lagi kita mula. Dalam satu ayat, apa yang awak nak capai dalam 30 hari ini?'),
  (0,'Hari pertama! Apa sahur awak tadi?'),
  (1,'Pukul berapa badan awak mula rasa letih hari ini?'),
  (2,'Berbuka nanti, apa yang masuk mulut dulu?'),
  (3,'Makanan sahur apa yang selalu buat awak haus sampai petang?'),
  (4,'Awak pilih berlatih pukul berapa, dan kenapa waktu itu?'),
  (5,'Berapa jam awak tidur malam tadi? Apa yang buat awak lambat tidur?'),
  (6,'Seminggu dah lepas! Apa satu perkara yang awak bangga?'),
  (7,'Gerakan apa yang dah rasa lebih mudah berbanding minggu lepas?'),
  (8,'Air berbuka pilihan awak: air kosong, air kelapa atau sirap?'),
  (9,'Kalau boleh beli satu benda saja di bazar, awak pilih apa?'),
  (10,'Lauk apa yang awak boleh makan setiap hari tanpa jemu?'),
  (11,'Sayur apa yang semua orang di rumah awak akan makan?'),
  (12,'Moreh paling sedap yang awak pernah jumpa, di mana?'),
  (13,'Hari paling letih minggu ini, apa yang buat awak bangun juga?'),
  (14,'Separuh jalan! Apa yang dah berubah: tenaga, tidur atau mood?'),
  (15,'Siapa yang paling banyak beri awak semangat bulan ini?'),
  (16,'Buah apa yang wajib ada masa berbuka di rumah awak?'),
  (17,'Kopi atau teh? Dan awak minum pukul berapa?'),
  (18,'Berbuka ramai-ramai atau di rumah saja, mana awak lebih suka?'),
  (19,'Alasan apa yang paling selalu datang bila awak malas nak berlatih?'),
  (20,'Minggu ketiga selalunya paling berat. Satu tabiat apa yang awak nak pertahankan?'),
  (21,'Macam mana awak susun masa antara ibadah, kerja dan rehat?'),
  (22,'Baju Raya awak tahun ini warna apa?'),
  (23,'Kuih Raya apa yang awak memang tak boleh tolak?'),
  (24,'Apa sahur paling ringkas awak yang tetap mengenyangkan?'),
  (25,'Rumah siapa yang awak paling tunggu untuk beraya?'),
  (26,'Kalau boleh ulang minggu pertama, apa yang awak buat lain?'),
  (27,'Dua tabiat mana yang awak nak bawa selepas Ramadhan?'),
  (28,'Siapa dalam team ini yang awak nak ucap terima kasih?'),
  (29,'Kita dah sampai hujung. Satu perkataan untuk Ramadhan awak tahun ini?')
on conflict (k) do update set body = excluded.body;

-- puts question k in the room, once a day; returns its id, or null
create or replace function public.ram_chat_ask_put(p_k int)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_who uuid; v_body text; v_id bigint; d date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
begin
  perform pg_advisory_xact_lock(hashtextextended('ram_chat:ask', 0));
  select body into v_body from public.ram_chat_asks where k = p_k;
  select user_id into v_who from public.ram_chat_members where public.ram_chat_staff(user_id) and not banned order by joined_at limit 1;
  if v_body is null or v_who is null
     or exists (select 1 from public.ram_chat_msgs where kind = 'ask' and (created_at at time zone 'Asia/Kuala_Lumpur')::date = d) then return null; end if;
  insert into public.ram_chat_msgs (room, user_id, kind, body) values ('a', v_who, 'ask', v_body) returning id into v_id;
  return v_id;
end $$;
create or replace function public.ram_chat_ask_today()
returns bigint language plpgsql security definer set search_path = public as $$
declare v_day1 date := '2027-02-08'; v text;
begin
  select value into v from public.plus_settings where key = 'ram_chat_day1';
  if v ~ '^\d{4}-\d\d-\d\d$' then v_day1 := v::date; end if;
  return public.ram_chat_ask_put((now() at time zone 'Asia/Kuala_Lumpur')::date - v_day1);
end $$;
-- staff: put today's written question up now
create or replace function public.ram_chat_ask(p_k int)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  perform public.ram_chat_room();
  if not public.ram_chat_staff(auth.uid()) then raise exception 'staff' using errcode = 'insufficient_privilege'; end if;
  return public.ram_chat_ask_put(p_k) is not null;
end $$;
-- 09:03 UTC = 5.03 pm in Malaysia; outside the program's days it does nothing
select cron.unschedule('ram-chat-ask') where exists (select 1 from cron.job where jobname = 'ram-chat-ask');
select cron.schedule('ram-chat-ask', '3 9 * * *', 'select public.ram_chat_ask_today()');

-- ── the Chat page, with the question and the cheers ──────────────
create or replace function public.ram_chat_hub()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare m public.ram_chat_members; v_staff boolean := public.ram_chat_staff(auth.uid());
begin
  if auth.uid() is null then raise exception 'signin' using errcode = 'insufficient_privilege'; end if;
  if not public.ram_chat_can(auth.uid()) then return jsonb_build_object('ok', false, 'why', 'no_access'); end if;
  select * into m from public.ram_chat_members where user_id = auth.uid();
  if m.user_id is null then return jsonb_build_object('ok', true, 'joined', false, 'staff', v_staff); end if;
  if m.banned then return jsonb_build_object('ok', false, 'why', 'banned'); end if;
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
                from public.ram_chat_trained() d));
end $$;

-- ── writing: as in 64, with 'ask' for staff, and a word to whoever was answered ──
create or replace function public.ram_chat_send(p_body text, p_parent bigint default null, p_kind text default 'text', p_room text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_room text := public.ram_chat_room(p_room); v_staff boolean := public.ram_chat_staff(auth.uid());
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
      perform public.ram_chat_tell(v_to, public.ram_chat_name(auth.uid()) || ' balas awak 💬', v_body, 'ramt' || t.id, 'ram-t-' || t.id);
    end if;
  end if;
  return public.ram_chat_row(g);
end $$;

-- ── only signed-in people, and only the doors ────────────────────
revoke all on function public.ram_chat_name(uuid), public.ram_chat_photo(uuid), public.ram_chat_quiet(timestamptz), public.ram_chat_tell(uuid[],text,text,text,text),
  public.ram_chat_trained(), public.ram_chat_ask_put(int), public.ram_chat_ask_today() from public, anon, authenticated;
revoke all on function public.ram_chat_hub(), public.ram_chat_team(), public.ram_chat_done(text), public.ram_chat_cheer(bigint), public.ram_chat_push(boolean),
  public.ram_chat_ask(int), public.ram_chat_send(text,bigint,text,text) from public, anon;
grant execute on function public.ram_chat_hub(), public.ram_chat_team(), public.ram_chat_done(text), public.ram_chat_cheer(bigint), public.ram_chat_push(boolean),
  public.ram_chat_ask(int), public.ram_chat_send(text,bigint,text,text) to authenticated;
