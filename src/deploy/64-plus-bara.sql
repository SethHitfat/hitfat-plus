-- ═══════════════════════════════════════════════════════════════
--  HITFAT+ · BARA, the weight-loss coach (HITFAT+ VIP)
--  Run after 63-trial-orders.sql, before deploying the bara function.
--  Safe to run again.
--
--  Bara is an AI coach, so every answer costs tokens. This file is what
--  keeps that cost known and bounded:
--
--    plus_bara_log     one row for each message or check-in: who, which
--                      day, the model, the tokens and what they cost.
--                      Never what was said.
--    plus_bara_take    takes one message from today's allowance, or says
--                      no. Counting and taking happen under one lock, so
--                      two quick taps cannot both be "number 20".
--    plus_bara_usage   the cost of each member over some days, for admins.
--
--  The day is the Malaysian day. Only the bara edge function (service role)
--  writes here or calls the functions. The rows say what each member costs,
--  so only an admin may read them.
--
--  Who gets in while Bara is hidden (BARA_LIVE=false in the function):
--  the user ids in plus_settings 'bara_admin_ids'. It is its own list
--  because an 'admin' in club_members can also delete accounts.
--
--  A VIP membership is a row in plus_entitlements with sku vip_3m, vip_6m or
--  vip_12m, kind 'pass' and an expires_at. The names do not begin with
--  sub_, which means HITFAT+ and its scans everywhere else.
--
--  Without VIP a member may try Bara: 5 messages a month (p_month).
-- ═══════════════════════════════════════════════════════════════

create table if not exists public.plus_bara_log (
  id                 bigint generated always as identity primary key,
  user_id            uuid not null references auth.users(id) on delete cascade,
  kind               text not null check (kind in ('chat','checkin')),
  day                date not null default ((now() at time zone 'Asia/Kuala_Lumpur')::date),
  status             text not null default 'open' check (status in ('open','ok','failed')),
  model              text,
  input_tokens       integer not null default 0,
  output_tokens      integer not null default 0,
  cache_write_tokens integer not null default 0,
  cache_read_tokens  integer not null default 0,
  cost_usd           numeric(10,6) not null default 0,
  created_at         timestamptz not null default now(),
  finished_at        timestamptz
);
create index if not exists plus_bara_log_user_day on public.plus_bara_log (user_id, day);
create index if not exists plus_bara_log_day on public.plus_bara_log (day);

alter table public.plus_bara_log enable row level security;
drop policy if exists plus_bara_log_read on public.plus_bara_log;
create policy plus_bara_log_read on public.plus_bara_log
  for select using (public.plus_is_admin());
revoke all on public.plus_bara_log from anon, authenticated;
grant select on public.plus_bara_log to authenticated;

-- A failed answer gives the message back. A row still 'open' after three
-- minutes belongs to a call that died, so it stops counting as well. p_tries
-- bounds every attempt in a day, failed ones included.
create or replace function public.plus_bara_take(p_user uuid, p_kind text, p_cap int, p_tries int, p_month boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_day  date := (now() at time zone 'Asia/Kuala_Lumpur')::date;
  v_from date := case when p_month then date_trunc('month', v_day)::date else v_day end;
  v_used int; v_all int; v_id bigint;
begin
  if p_kind not in ('chat','checkin') then raise exception 'bad kind'; end if;
  perform pg_advisory_xact_lock(hashtextextended('bara:' || p_user::text, 0));
  select count(*) filter (where kind = p_kind and (status = 'ok'
                            or (status = 'open' and created_at > now() - interval '3 minutes'))),
         count(*) filter (where day = v_day)
    into v_used, v_all
    from public.plus_bara_log where user_id = p_user and day between v_from and v_day;
  if v_used >= p_cap then return jsonb_build_object('ok', false, 'why', 'cap', 'used', v_used); end if;
  if v_all >= p_tries then return jsonb_build_object('ok', false, 'why', 'tries', 'used', v_used); end if;
  insert into public.plus_bara_log (user_id, kind, day) values (p_user, p_kind, v_day) returning id into v_id;
  return jsonb_build_object('ok', true, 'id', v_id, 'used', v_used + 1);
end $$;

create or replace function public.plus_bara_today(p_user uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'chat',    count(*) filter (where kind = 'chat' and day = d.d),
    'checkin', count(*) filter (where kind = 'checkin' and day = d.d),
    'month',   count(*) filter (where kind = 'chat'))
  from public.plus_bara_log, (select (now() at time zone 'Asia/Kuala_Lumpur')::date as d) d
  where user_id = p_user and day between date_trunc('month', d.d)::date and d.d
    and (status = 'ok' or (status = 'open' and created_at > now() - interval '3 minutes'));
$$;

create or replace function public.plus_bara_usage(p_days int default 30)
returns table (user_id uuid, email text, chats bigint, checkins bigint, failed bigint,
               tokens_in bigint, tokens_out bigint, cost_usd numeric, last_at timestamptz)
language sql stable security definer set search_path = public as $$
  select l.user_id, u.email::text,
         count(*) filter (where l.kind = 'chat' and l.status = 'ok'),
         count(*) filter (where l.kind = 'checkin' and l.status = 'ok'),
         count(*) filter (where l.status = 'failed'),
         sum(l.input_tokens + l.cache_write_tokens + l.cache_read_tokens)::bigint,
         sum(l.output_tokens)::bigint, sum(l.cost_usd), max(l.created_at)
  from public.plus_bara_log l join auth.users u on u.id = l.user_id
  where l.day > (now() at time zone 'Asia/Kuala_Lumpur')::date - greatest(1, least(p_days, 366))
  group by l.user_id, u.email order by sum(l.cost_usd) desc limit 200;
$$;

revoke all on function public.plus_bara_take(uuid, text, int, int, boolean) from public, anon, authenticated;
revoke all on function public.plus_bara_today(uuid)                from public, anon, authenticated;
revoke all on function public.plus_bara_usage(int)                 from public, anon, authenticated;
grant execute on function public.plus_bara_take(uuid, text, int, int, boolean) to service_role;
grant execute on function public.plus_bara_today(uuid)                to service_role;
grant execute on function public.plus_bara_usage(int)                 to service_role;

-- The same two accounts that see the app's other hidden features.
insert into public.plus_settings (key, value)
select 'bara_admin_ids', string_agg(id::text, ',' order by created_at)
  from auth.users where lower(email) in ('sethnasser1991@gmail.com', 'hitfat91@gmail.com')
having count(*) > 0
on conflict (key) do nothing;

-- the sale push names what was sold: 59-plus-sync.sql's list, and VIP
create or replace function public.plus_sku_label(p text)
returns text language sql immutable as $$
  select case p
    when 'prog_lad4'     then 'MAK2FIT 30'
    when 'prog_mula'     then 'THE START'
    when 'prog_sync30'   then 'HITFAT SYNC 30'
    when 'prog_ay30'     then 'AYAH2FIT 30'
    when 'prog_wl30'     then 'BURN30'
    when 'prog_d6'       then 'DIET 6 MINGGU 6KG'
    when 'bundle_all'    then 'All programs bundle'
    when 'sub_plus_6m'   then 'HITFAT+ 6 bulan'
    when 'sub_plus_12m'  then 'HITFAT+ 12 bulan'
    when 'sub_coach_6m'  then 'HITFAT+ Coach 6 bulan'
    when 'sub_coach_12m' then 'HITFAT+ Coach 12 bulan'
    when 'scan_d3'       then 'Meal Scan 3/hari'
    when 'scan_d6'       then 'Meal Scan 6/hari'
    when 'scan_dx'       then 'Meal Scan Unlimited'
    when 'vip_3m'        then 'HITFAT+ VIP 3 bulan'
    when 'vip_6m'        then 'HITFAT+ VIP 6 bulan'
    when 'vip_12m'       then 'HITFAT+ VIP 12 bulan'
    else p end
$$;
