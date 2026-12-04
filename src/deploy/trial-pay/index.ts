/* ═══════════════════════════════════════════════════════════════
   HITFAT · trial-pay
   The December gym trial, RM19 for 2 sessions of the Saturday-morning
   Unlimited class (9.30–10.15 pagi, men and women), sold on hitfat.io/trial
   and paid on Bayarcash (27 Nov 2026, Seth: "rm 19 untuk kelas sabtu pagi
   unlimited saja", then "Ya, ikut cadangan": hitfat.io/trial + Bayarcash).

   A sibling of shop-pay, kept apart so neither the programs' checkout nor the
   tee shop is touched. The page sends who is coming and which Saturday, never
   a price: the price and the open dates are decided here.

   POST ?action=create    {name, phone, email, job, date, channel}
        → records the order (trial_orders), opens a Bayarcash payment intent,
          returns {url}. Back to SITE/trial/?order=…
   POST ?action=callback  Bayarcash, server to server, signed (as shop-pay).
   GET  ?action=status&order=HT…  the trial page asking after payment; a pending
        order is looked up on Bayarcash. Answers the status and the booking
        (first name, date, slot) only.

   Deploy:  supabase functions deploy trial-pay --no-verify-jwt
   Secrets: BAYARCASH_TOKEN · BAYARCASH_PORTAL_KEY · BAYARCASH_SECRET (already set)
   Table:   63-trial-orders.sql
   ═══════════════════════════════════════════════════════════════ */

import { createClient } from 'jsr:@supabase/supabase-js@2';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { CHANNELS, BC_API, SITE, CORS, json, isPaidStatus, isFailedStatus } from '../_shared/catalogue.ts';

/* ── THE TRIAL: the only place the price and the dates are trusted ── */
const PRICE = 19;                       // RM, 2 sessions
const KELAS = 'unlimited_sabtu';
const SLOT = '9.30–10.15 pagi';
/* first sessions that can be booked: December 2026 Saturdays; 12 Dec is closed
   (HYROX Malaysia 9–13 Dec). A date closes the day before (on the Saturday itself it is refused). */
const DATES = ['2026-12-05', '2026-12-19', '2026-12-26'];

function admin() {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { persistSession: false } });
}
function todayKL(): string {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

/* Bayarcash's signature: the same checks shop-pay makes */
const SIGNED = ['amount', 'order_number', 'payer_email', 'payer_name', 'payment_channel'];
const TX_SIGNED = ['record_type', 'transaction_id', 'exchange_reference_number', 'exchange_transaction_id', 'order_number',
  'currency', 'amount', 'payer_name', 'payer_email', 'payer_bank_name', 'status', 'status_description', 'datetime'];
function hmacOf(p: Record<string, unknown>, keys: string[], secret: string): string {
  const body = keys.filter((k) => p[k] !== undefined && p[k] !== null).sort().map((k) => String(p[k]).trim()).join('|');
  return createHmac('sha256', secret).update(body).digest('hex');
}
function hmacExact(p: Record<string, unknown>, keys: string[], secret: string): string {
  const body = keys.slice().sort().map((k) => (p[k] === undefined || p[k] === null) ? '' : String(p[k])).join('|');
  return createHmac('sha256', secret).update(body).digest('hex');
}
function same(x: string, y: string): boolean {
  const e = new TextEncoder(), a = e.encode(x), b = e.encode(y);
  return a.length === b.length && timingSafeEqual(a, b);
}
function verify(p: Record<string, unknown>, secret: string): boolean {
  const given = String(p.checksum || '').toLowerCase();
  if (!given) return false;
  if (same(hmacExact(p, TX_SIGNED, secret), given)) return true;
  const every = Object.keys(p).filter((k) => k !== 'checksum');
  return same(hmacOf(p, SIGNED, secret), given) || same(hmacOf(p, every, secret), given);
}

async function markPaid(db: any, o: any, tx: string, paid: number): Promise<boolean> {
  if (!(paid >= Number(o.amount))) {
    await db.from('trial_orders').update({ status: 'failed', note: 'amount ' + paid + ' < ' + o.amount })
      .eq('order_number', o.order_number).neq('status', 'paid');
    return false;
  }
  await db.from('trial_orders').update({ status: 'paid', transaction_id: tx || null, paid_at: new Date().toISOString() })
    .eq('order_number', o.order_number).neq('status', 'paid');
  return true;
}

/* what the page may show after payment: nothing beyond the booking itself */
function summary(o: any) {
  return { status: o.status, first: String(o.name || '').split(' ')[0], date: o.first_date, slot: o.slot,
    amount: Number(o.amount), order: o.order_number };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const q = new URL(req.url).searchParams, action = q.get('action') || '';

  try {
    /* ── create: the page's Bayar button ── */
    if (action === 'create' && req.method === 'POST') {
      const TOKEN = Deno.env.get('BAYARCASH_TOKEN'), PORTAL = Deno.env.get('BAYARCASH_PORTAL_KEY');
      if (!TOKEN || !PORTAL) return json({ error: 'Bayaran belum tersedia.' }, 500);
      let b: any = {}; try { b = await req.json(); } catch { /* checked below */ }
      if (String(b?.hp || '')) return json({ error: 'Cuba lagi.' }, 400);        // honeypot
      const name = String(b?.name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      const email = String(b?.email || '').trim().toLowerCase().slice(0, 120);
      const phone = String(b?.phone || '').replace(/[^\d+]/g, '').slice(0, 16);
      const job = String(b?.job || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      const date = String(b?.date || '');
      if (name.length < 2) return json({ error: 'Masukkan nama penuh anda.' }, 400);
      if (phone.replace(/\D/g, '').length < 9) return json({ error: 'Masukkan no. telefon penuh.' }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'Emel tidak sah.' }, 400);
      if (job.length < 2) return json({ error: 'Masukkan kerja anda.' }, 400);
      if (DATES.indexOf(date) < 0) return json({ error: 'Pilih tarikh sesi pertama.' }, 400);
      /* booking closes the day before: on the Saturday itself the class has already started or passed */
      if (date <= todayKL()) return json({ error: 'Pendaftaran untuk tarikh ini sudah ditutup. Pilih Sabtu yang lain.' }, 400);
      const channel = CHANNELS.indexOf(Number(b?.channel)) > -1 ? Number(b.channel) : 1;

      const db = admin();
      /* the same phone paying twice within a few minutes is a double tap, not two people */
      const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      const { count } = await db.from('trial_orders').select('order_number', { count: 'exact', head: true })
        .eq('phone', phone).gte('created_at', since);
      if ((count || 0) >= 5) return json({ error: 'Terlalu banyak cubaan. Cuba lagi sebentar.' }, 429);

      const rnd = crypto.getRandomValues(new Uint8Array(6)), tail = Array.from(rnd, (x) => (x % 36).toString(36)).join('').toUpperCase();
      const order_number = 'HT' + Date.now().toString(36).toUpperCase() + tail;
      const { error: oErr } = await db.from('trial_orders').insert({
        order_number, name, phone, email, job, kelas: KELAS, first_date: date, slot: SLOT, amount: PRICE, channel,
        meta: { ip: (req.headers.get('x-forwarded-for') || '').split(',')[0].trim().slice(0, 64), ua: (req.headers.get('user-agent') || '').slice(0, 400),
          ref: String(b?.ref || '').slice(0, 200) },
      });
      if (oErr) return json({ error: 'Pendaftaran tidak dapat dimulakan.', detail: oErr.message }, 500);

      const amount = PRICE.toFixed(2);
      const intent: Record<string, unknown> = {
        payment_channel: channel, portal_key: PORTAL, order_number, amount,
        payer_name: name, payer_email: email, payer_telephone_number: phone,
        return_url: SITE + '/trial/?order=' + encodeURIComponent(order_number),
        callback_url: (Deno.env.get('SUPABASE_URL') || '') + '/functions/v1/trial-pay?action=callback',
        metadata: 'gym_trial19',
      };
      const SECRET = Deno.env.get('BAYARCASH_SECRET');
      if (SECRET) {
        const parts: Record<string, unknown> = { payment_channel: channel, order_number, amount, payer_name: name, payer_email: email };
        intent.checksum = createHmac('sha256', SECRET)
          .update(Object.keys(parts).sort().map((k) => String(parts[k]).trim()).join('|')).digest('hex');
      }
      const res = await fetch(BC_API + '/payment-intents', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + TOKEN }, body: JSON.stringify(intent),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok || !d || !d.url) {
        await db.from('trial_orders').update({ status: 'failed', note: JSON.stringify(d).slice(0, 400) }).eq('order_number', order_number);
        console.error('trial-pay: intent failed', res.status, JSON.stringify(d).slice(0, 400));
        return json({ error: 'Halaman bayaran tidak dapat dibuka. Cuba lagi.' }, 502);
      }
      return json({ url: d.url, order_number });
    }

    /* ── callback: Bayarcash, signed ── */
    if (action === 'callback' && req.method === 'POST') {
      const SECRET = Deno.env.get('BAYARCASH_SECRET');
      if (!SECRET) { console.error('trial-pay: BAYARCASH_SECRET missing'); return json({ ok: false }, 500); }
      let p: Record<string, unknown> = {};
      const ct = req.headers.get('content-type') || '';
      if (ct.includes('application/json')) p = await req.json();
      else { const f = await req.formData(); f.forEach((v, k) => { p[k] = typeof v === 'string' ? v : String(v); }); }
      if (!verify(p, SECRET)) { console.warn('trial-pay: bad checksum', String(p.order_number || '')); return json({ ok: false, error: 'bad_checksum' }, 401); }
      const db = admin();
      const { data: o } = await db.from('trial_orders').select('*').eq('order_number', String(p.order_number || '')).maybeSingle();
      if (!o) return json({ ok: false }, 404);
      if (o.status === 'paid') return json({ ok: true, already: true });
      if (!isPaidStatus(p.status)) {
        if (isFailedStatus(p.status)) await db.from('trial_orders').update({ status: 'failed', note: 'status=' + String(p.status) })
          .eq('order_number', o.order_number).neq('status', 'paid');
        return json({ ok: true });
      }
      return json({ ok: await markPaid(db, o, String(p.transaction_id || p.id || ''), Number(String(p.amount ?? '').replace(/[^\d.]/g, ''))) });
    }

    /* ── status: the page asking after Bayarcash sends the buyer back ── */
    if (action === 'status') {
      const order = (q.get('order') || '').trim().slice(0, 40);
      if (!/^HT[A-Z0-9]+$/.test(order)) return json({ status: 'unknown' });
      const db = admin();
      const { data: o } = await db.from('trial_orders').select('*').eq('order_number', order).maybeSingle();
      if (!o) return json({ status: 'unknown' });
      if (o.status !== 'pending') return json(summary(o));
      const TOKEN = Deno.env.get('BAYARCASH_TOKEN');
      if (TOKEN) {
        try {
          const r = await fetch(BC_API + '/transactions?order_number=' + encodeURIComponent(order),
            { headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + TOKEN } });
          if (r.ok) {
            const d = await r.json();
            const list: any[] = Array.isArray(d) ? d : (d && d.data) || [];
            const won = list.find((t) => isPaidStatus(t.status));
            if (won && await markPaid(db, o, String(won.id || won.transaction_id || ''), Number(String(won.amount ?? '').replace(/[^\d.]/g, ''))))
              return json({ ...summary(o), status: 'paid' });
            if (list.length && list.every((t) => isFailedStatus(t.status))) {
              await db.from('trial_orders').update({ status: 'failed', note: 'bayarcash status' }).eq('order_number', order).eq('status', 'pending');
              return json({ ...summary(o), status: 'failed' });
            }
          }
        } catch { /* stays pending; the callback may still come */ }
      }
      return json(summary(o));
    }

    return json({ error: 'Unknown action' }, 400);
  } catch (e) {
    console.error('trial-pay crashed', e);
    return json({ error: 'Ralat. Cuba lagi.' }, 500);
  }
});
