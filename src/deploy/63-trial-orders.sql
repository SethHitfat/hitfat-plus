-- ═══════════════════════════════════════════════════════════════
--  HITFAT · TRIAL RM19 (gym trial, hitfat.io/trial). Safe to run again.
--
--  (27 Nov 2026, Seth: "rm 19 untuk kelas sabtu pagi unlimited saja", 2 sessions,
--  9.30–10.15 pagi, men and women; "Ya, ikut cadangan": hitfat.io/trial + Bayarcash.)
--  trial-pay writes here with the service role; price and dates are checked
--  there, never trusted from the page. Like the tee shop (60–62):
--  1. trial_orders: one paid registration = one row.
--  2. Phone push when a row turns paid: "Trial RM19 · Daftar baru", OS mark,
--     opens OS on the Trial page (sw.js '/os-trial').
--  3. os_trial(key) / os_trial_mark(key, order, state): read by the OS edge
--     function trial-report with the OS report key, exactly as os_store.
--  Gym trials are NOT HITFAT+ sales: they never go into os_report.
-- ═══════════════════════════════════════════════════════════════

/* 1. the orders */
create table if not exists public.trial_orders (
  order_number    text primary key,              -- 'HT…', made by trial-pay
  name            text not null,
  phone           text not null,
  email           text not null,                 -- Bayarcash needs one for the receipt
  job             text,
  kelas           text not null default 'unlimited_sabtu',
  first_date      date not null,                 -- the first session (a Saturday)
  slot            text not null,
  amount          numeric(10,2) not null,
  channel         int,
  status          text not null default 'pending' check (status in ('pending','paid','failed')),
  state           text not null default 'new' check (state in ('new','sah','datang','tak')),
  transaction_id  text,
  note            text,
  meta            jsonb,
  created_at      timestamptz not null default now(),
  paid_at         timestamptz
);
create index if not exists trial_orders_paid on public.trial_orders (first_date, paid_at) where status = 'paid';

alter table public.trial_orders enable row level security;
drop policy if exists trial_orders_admin on public.trial_orders;
create policy trial_orders_admin on public.trial_orders
  for select using (public.plus_is_admin());

/* 2. the phone push, once, when the order turns paid */
create or replace function public.trial_sale_alert()
returns trigger language plpgsql security definer set search_path = public as $$
declare k text; u jsonb;
begin
  if new.status = 'paid' and old.status is distinct from 'paid' then
    select value into k from plus_settings where key = 'push_cron_key';
    select coalesce(jsonb_agg(user_id::text), '[]'::jsonb) into u from plus_sale_alert_to;
    if k is null or jsonb_array_length(u) = 0 then return new; end if;
    perform net.http_post(
      url     := 'https://ercvaagznsndvrewlvgt.supabase.co/functions/v1/plus-push?action=notify&key=' || k,
      headers := '{"Content-Type":"application/json"}'::jsonb,
      body    := jsonb_build_object(
                   'users', u,
                   'title', '🏋️ Trial RM19 · Daftar baru!',
                   'body',  coalesce(nullif(btrim(split_part(coalesce(new.name, ''), ' ', 1)), ''), 'Peserta')
                            || ' · Sabtu ' || to_char(new.first_date, 'FMDD') || ' Dis · ' || new.slot,
                   'url',   '/os-trial',
                   'icon',  '/img/mascot/push/os.png',
                   'tag',   'trial-' || new.order_number),
      timeout_milliseconds := 10000);
  end if;
  return new;
exception when others then
  raise warning 'trial sale alert failed: %', sqlerrm;
  return new;
end
$$;
drop trigger if exists trial_sale_alert on public.trial_orders;
create trigger trial_sale_alert after update of status on public.trial_orders
  for each row execute function public.trial_sale_alert();

/* 3a. the paid registrations, for OS */
create or replace function public.os_trial(p_key text)
returns jsonb
language plpgsql
stable security definer
set search_path = public
as $$
declare res jsonb;
begin
  if not exists (select 1 from os_report_key
                  where key_hash = encode(sha256(convert_to(coalesce(p_key, ''), 'UTF8')), 'hex')) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'generated_at', now(),
    'orders', coalesce((
      select jsonb_agg(jsonb_build_object(
               'order', o.order_number, 'name', o.name, 'phone', o.phone, 'email', o.email,
               'job', o.job, 'kelas', o.kelas, 'first_date', o.first_date, 'slot', o.slot,
               'amount', o.amount, 'channel', o.channel, 'state', o.state,
               'paid_at', o.paid_at, 'created_at', o.created_at)
             order by o.first_date, o.paid_at)
        from trial_orders o where o.status = 'paid'), '[]'::jsonb),
    'open', (select count(*) from trial_orders where status = 'pending' and created_at > now() - interval '2 days')
  ) into res;
  return res;
end $$;
revoke all on function public.os_trial(text) from public;
grant execute on function public.os_trial(text) to anon, authenticated;

/* 3b. staff mark a registration: sah (confirmed on WhatsApp) / datang / tak datang */
create or replace function public.os_trial_mark(p_key text, p_order text, p_state text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  if not exists (select 1 from os_report_key
                  where key_hash = encode(sha256(convert_to(coalesce(p_key, ''), 'UTF8')), 'hex')) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_state not in ('new', 'sah', 'datang', 'tak') then return jsonb_build_object('ok', false, 'error', 'state'); end if;
  update trial_orders set state = p_state where order_number = p_order and status = 'paid';
  get diagnostics n = row_count;
  return jsonb_build_object('ok', n = 1);
end $$;
revoke all on function public.os_trial_mark(text, text, text) from public;
grant execute on function public.os_trial_mark(text, text, text) to anon, authenticated;

select 'trial orders ready' as status;
