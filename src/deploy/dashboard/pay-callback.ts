/* ═══════════════════════════════════════════════════════════════
   Single-file build for the Supabase dashboard editor, which takes one
   file per function. The shared catalogue and grant helper are inlined
   below instead of imported.

   Generated — do not hand-edit. The source of truth is
   deploy/<name>/index.ts plus deploy/_shared/.
   ═══════════════════════════════════════════════════════════════ */


import { createClient } from 'jsr:@supabase/supabase-js@2';
import { createHmac, timingSafeEqual } from 'node:crypto';

/* ── inlined from _shared/catalogue.ts ── */
/* ═══════════════════════════════════════════════════════════════
   The price list, server-side.

   This is the ONLY place a price is trusted. The browser sends a SKU and
   nothing else — never an amount — because a browser that can name its own
   price will eventually be asked to.

   These numbers must match store.js in the app. build.py compares the two
   and refuses to build if they drift, so a price changed in one place and
   not the other cannot ship.
   ═══════════════════════════════════════════════════════════════ */

type Sku = {
  price: number;                                   // ringgit
  kind: 'program' | 'credits' | 'pass' | 'bar';
  credits?: number;                                // credits packs
  days?: number;                                   // passes
  hold?: boolean;                                  // not on sale yet: only plus_settings.bara_admin_ids may buy
};

const CATALOGUE: Record<string, Sku> = {
  "bundle_all": { price: 199, kind: "program" },
  "prog_sig1": { price: 89, kind: "program" },      // HITFAT Transformation · 12wk
  "prog_sig2": { price: 69, kind: "program" },      // HITFAT Strong · 8wk
  "prog_sig3": { price: 49, kind: "program" },      // HITFAT Reset 21 · 3wk
  "prog_sig4": { price: 69, kind: "program" },      // HITFAT Lean 8 · 8wk
  "prog_rh1": { price: 29, kind: "program" },       // Knee Prehab · 4wk
  "prog_rh2": { price: 29, kind: "program" },       // Shoulder Prehab · 4wk
  "prog_rh3": { price: 29, kind: "program" },       // Hip & Lower Back · 4wk
  "prog_rh6": { price: 19, kind: "program" },       // Post-Workout Recovery · 2wk
  "prog_lad4": { price: 39, kind: "program" },      // Ladies Burn 30 (RM39 from 19 Oct 2026)
  "prog_ay30": { price: 39, kind: "program" },      // AYAH2FIT 30
  "prog_mula": { price: 59, kind: "program" },      // THE START (RM59 since 12 Nov 2026; RM49 on 11 Nov)
  "prog_sync30": { price: 59, kind: "program" },    // HITFAT SYNC 30, on its own page app.hitfat.io/sync (24 Nov 2026)
  "prog_men6": { price: 39, kind: "program" },      // Men's Body Reset
  "prog_f40": { price: 39, kind: "program" },       // Fit After 40
  "prog_bws8": { price: 39, kind: "program" },      // Bodyweight Strength
  "prog_hiit4": { price: 29, kind: "program" },     // Home HIIT
  "prog_min3": { price: 29, kind: "program" },      // Towel & Bottle
  "prog_reset12": { price: 59, kind: "program" },   // Full Body Reset
  "prog_mkb": { price: 19, kind: "program" },       // 7 Day Kettlebell
  "prog_mdb": { price: 19, kind: "program" },       // 14 Day Dumbbell
  "prog_m1": { price: 29, kind: "program" },        // 21 Day Home
  "prog_m2": { price: 39, kind: "program" },        // 8 Week Beginner Training
  "prog_m3": { price: 29, kind: "program" },        // 22 Minutes Hardcore
  "prog_wl30": { price: 39, kind: "program" },      // 30-Day Weight Loss · sold on its own, also on its landing page
  "prog_d6": { price: 39, kind: "program" },        // DIET 6 MINGGU 6KG · sold on its own, also on its landing page
  "prog_hx12": { price: 149, kind: "program" },     // HYROX 12-Week Race Ready (from HITFAT Hybrid, 19 Oct 2026)
  "prog_hx8": { price: 99, kind: "program" },       // HYROX 8-Week Race Prep
  "prog_hxft": { price: 19, kind: "program" },      // HYROX First Timer
  /* Meal Scan add-ons (12 Oct 2026): 30 days of a daily allowance, enforced in
     scan-food. The credit packs and old passes below are no longer sold and
     stay so a late callback still grants. */
  "scan_d3": { price: 9.9, kind: "pass", days: 30 },
  "scan_d6": { price: 14.9, kind: "pass", days: 30 },
  "scan_dx": { price: 24.9, kind: "pass", days: 30 },
  "scan_c20": { price: 19, kind: "credits", credits: 20 },
  "scan_c60": { price: 45, kind: "credits", credits: 60 },
  "scan_m": { price: 19, kind: "pass", days: 30 },
  "scan_y": { price: 99, kind: "pass", days: 365 },
  /* HITFAT+ membership. Stored as a pass: it ends on a date, and the scan
     function already treats a live pass as unlimited scanning. The SKU
     prefix is the tier. Programs, All Access and scan packs stay listed so
     an order made before the membership still grants on a late callback. */
  "sub_plus_6m":   { price: 179, kind: "pass", days: 183 },
  "sub_plus_12m":  { price: 249, kind: "pass", days: 365 },
  "sub_coach_6m":  { price: 349, kind: "pass", days: 183 },
  "sub_coach_12m": { price: 599, kind: "pass", days: 365 },
  /* HITFAT+ VIP: Bara, the AI coach (23 Dec 2026). SAMPLE PRICES. Take the
     holds off together with BARA_LIVE in bara.js and deploy/bara. */
  "vip_3m":  { price: 149, kind: "pass", days: 92, hold: true },
  "vip_6m":  { price: 249, kind: "pass", days: 183, hold: true },
  "vip_12m": { price: 399, kind: "pass", days: 365, hold: true },
};

/* 1 = FPX Online Banking · 6 = DuitNow QR — the two the portal offers */
const CHANNELS = [1, 6];

const BC_API = 'https://api.console.bayar.cash/v3';

/* Where the buyer comes back to. app.hitfat.io is HITFAT+'s own home — not
   hybrid.hitfat.io, which stays untouched. The secret overrides this, so the
   domain can move without redeploying. */
const SITE = Deno.env.get('HITFAT_PLUS_SITE') || 'https://app.hitfat.io';

const CORS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: CORS });
}

/* Turn a paid order into the row that grants it. Passes and credits differ:
   a pass expires, credits count down, a program never does either. */
function entitlementFor(sku: string, order: string) {
  const p = CATALOGUE[sku];
  if (!p) return null;
  const row: Record<string, unknown> = { sku, kind: p.kind, source: order };
  if (p.kind === 'credits') row.credits_left = p.credits ?? 0;
  if (p.kind === 'pass') {
    const d = new Date();
    d.setDate(d.getDate() + (p.days ?? 30));
    row.expires_at = d.toISOString();
  }
  return row;
}

/* A T42 edition is sold as "t42:<slug>" — 't42:t42-nov-2026'. Its price is
   NOT in the catalogue above: it lives on the edition's own row
   (t42_challenges.price_rm), read with the service role, so a new edition
   is an insert and not a redeploy. The browser still names only the SKU. */
function t42Slug(sku: string): string | null {
  const m = /^t42:([a-z0-9-]{3,60})$/.exec(String(sku || ''));
  return m ? m[1] : null;
}

/* Bayarcash transaction status: 3 = Success (0 New · 1 Pending · 2 Failed · 4 Cancelled) */
function isPaidStatus(s: unknown) {
  return String(s) === '3' || String(s).toLowerCase() === 'success';
}

/* A final no. 0 and 1 are not: DuitNow QR sends 1 before the buyer has paid. */
function isFailedStatus(s: unknown) {
  return ['2', '4', 'failed', 'cancelled'].includes(String(s).toLowerCase());
}

/* ── inlined from _shared/grant.ts ── */
/* One place that turns a settled order into an entitlement, so the push path
   (pay-callback) and the pull path (pay-status) can never grant differently.
   Two code paths granting the same purchase is exactly how one of them ends
   up giving away a program the other charges for. */


async function grant(admin: any, user_id: string, sku: string, order_number: string, tx: string) {
  /* A T42 place is not a plus_entitlements row. The registration IS the
     entitlement — one edition, one person — so paying turns that row from
     pending to paid, and nothing else in HITFAT+ changes. */
  const slug = t42Slug(sku);
  if (slug) {
    const { data: ch } = await admin.from('t42_challenges').select('id').eq('slug', slug).maybeSingle();
    if (!ch) { console.error('grant for unknown T42 edition', slug); return false; }
    const { error: rErr } = await admin.from('t42_registrations')
      .update({ status: 'paid', product_sku: sku })
      .eq('challenge_id', ch.id).eq('user_id', user_id).eq('status', 'pending');
    if (rErr) { console.error('T42 grant failed', rErr.message); return false; }
    await admin.from('plus_orders')
      .update({ status: 'paid', transaction_id: tx || null, paid_at: new Date().toISOString() })
      .eq('order_number', order_number);
    return true;
  }

  const row = entitlementFor(sku, order_number);
  if (!row) { console.error('grant for unknown sku', sku); return false; }

  /* A membership bought while one of the same tier is still running starts
     where that one ends. Renewing early must add months, not overwrite them. */
  if (sku.startsWith('sub_') || sku.startsWith('scan_d') || sku.startsWith('vip_')) {
    /* a Meal Scan add-on renews the same way, by its own SKU */
    const tier = sku.startsWith('scan_d') ? sku : sku.startsWith('vip_') ? 'vip_' : sku.startsWith('sub_coach') ? 'sub_coach' : 'sub_plus';
    const { data: live } = await admin.from('plus_entitlements')
      .select('expires_at').eq('user_id', user_id).like('sku', tier + '%')
      .gt('expires_at', new Date().toISOString())
      .order('expires_at', { ascending: false }).limit(1);
    const from = live && live[0] ? new Date(live[0].expires_at) : new Date();
    const days = CATALOGUE[sku]?.days ?? 0;
    from.setDate(from.getDate() + days);
    row.expires_at = from.toISOString();
  }

  const { error } = await admin.from('plus_entitlements').insert({ ...row, user_id });

  /* 23505 = the unique index on (user_id, sku) for programs. A duplicate here
     means a retry landed twice, which is success, not failure. */
  if (error && error.code !== '23505') { console.error('grant failed', error.message); return false; }

  await admin.from('plus_orders')
    .update({ status: 'paid', transaction_id: tx || null, paid_at: new Date().toISOString() })
    .eq('order_number', order_number);
  await commission(admin, user_id, sku, order_number);
  return true;
}

/* An affiliate's commission for an order that came through her link (26 Oct
   2026). The rules (approved code, not her own purchase, the rate) are in
   plus_commission_record; the order number is unique there, so the push and
   pull paths both calling this records it once. Never blocks the grant. */
async function commission(admin: any, user_id: string, sku: string, order_number: string) {
  try {
    const { data: o } = await admin.from('plus_orders').select('ref, amount').eq('order_number', order_number).maybeSingle();
    if (!o || !o.ref) return;
    const { data: u } = await admin.auth.admin.getUserById(user_id);
    const { error } = await admin.rpc('plus_commission_record', { p_order: order_number, p_source: 'app', p_sku: sku,
      p_sale: o.amount, p_ref: o.ref, p_buyer: user_id, p_email: u?.user?.email || null });
    if (error) console.error('commission failed', error.message);
  } catch (e) { console.error('commission crashed', String(e)); }
}

/* ═══════════════════════════════════════════════════════════════
   HITFAT+ · pay-callback
   Bayarcash calls this server-to-server when a payment settles.

   Hybrid points its callback_url at /.netlify/functions/pay-callback, and
   that file does not exist — so nothing ever lands there and every unlock
   depends on the buyer coming back and the app polling. That works, but a
   buyer who closes the tab stays locked out until they open the app again.
   This function makes the push path real; pay-status still provides the
   pull path as a backstop, so a lost callback cannot strand a payment.

   Deployed with --no-verify-jwt, because Bayarcash has no user session.
   That is exactly why the checksum below is not optional: without it,
   anyone who learns the URL could POST a fake "paid" and grant themselves
   the catalogue.

   Deploy:  supabase functions deploy pay-callback --no-verify-jwt
   Secrets: BAYARCASH_SECRET
   ═══════════════════════════════════════════════════════════════ */


/* What Bayarcash signs: HMAC-SHA256 over field values sorted by key and
   joined with "|". The payment intent signs these five; a transaction
   callback signs every field it sends. Both are checked — either one
   needs the secret, so accepting either is no weaker than one. */
const SIGNED = ['amount', 'order_number', 'payer_email', 'payer_name', 'payment_channel'];

function hmacOf(payload: Record<string, unknown>, keys: string[], secret: string): string {
  const body = keys
    .filter((k) => payload[k] !== undefined && payload[k] !== null)
    .sort()
    .map((k) => String(payload[k]).trim())
    .join('|');
  return createHmac('sha256', secret).update(body).digest('hex');
}

/* Constant time — a plain === leaks the answer a byte at a time. Bytes via
   TextEncoder: Deno has no Node Buffer global (the old code crashed here
   on every callback). */
function same(x: string, y: string): boolean {
  const enc = new TextEncoder();
  const a = enc.encode(x), b = enc.encode(y);
  return a.length === b.length && timingSafeEqual(a, b);
}

/* What Bayarcash's transaction callback really signs (24 Oct 2026, found on
   the first real payment, which the two checks below refused): these
   thirteen, sorted by key, a missing one as an empty value, joined with
   "|", untrimmed — bayarcash-php-sdk verifyTransactionCallbackData. */
const TX_SIGNED = ['record_type', 'transaction_id', 'exchange_reference_number', 'exchange_transaction_id', 'order_number',
  'currency', 'amount', 'payer_name', 'payer_email', 'payer_bank_name', 'status', 'status_description', 'datetime'];
function hmacExact(payload: Record<string, unknown>, keys: string[], secret: string): string {
  const body = keys.slice().sort().map((k) => (payload[k] === undefined || payload[k] === null) ? '' : String(payload[k])).join('|');
  return createHmac('sha256', secret).update(body).digest('hex');
}

function verify(payload: Record<string, unknown>, secret: string): boolean {
  const given = String(payload.checksum || '').toLowerCase();
  if (!given) return false;
  if (same(hmacExact(payload, TX_SIGNED, secret), given)) return true;
  const every = Object.keys(payload).filter((k) => k !== 'checksum');
  return same(hmacOf(payload, SIGNED, secret), given) || same(hmacOf(payload, every, secret), given);
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST')    return json({ error: 'Method not allowed' }, 405);

  const SECRET = Deno.env.get('BAYARCASH_SECRET');
  if (!SECRET) { console.error('BAYARCASH_SECRET missing — refusing to trust any callback'); return json({ ok: false }, 500); }

  try {
    /* Bayarcash may post JSON or form-encoded depending on portal settings */
    let p: Record<string, unknown> = {};
    const ct = req.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      p = await req.json();
    } else {
      const f = await req.formData();
      f.forEach((v, k) => { p[k] = typeof v === 'string' ? v : String(v); });
    }

    if (!verify(p, SECRET)) {
      console.warn('callback rejected: bad checksum', String(p.order_number || ''), 'fields', Object.keys(p).sort().join(','));
      return json({ ok: false, error: 'bad_checksum' }, 401);
    }

    const order_number = String(p.order_number || '');
    if (!order_number) return json({ ok: false, error: 'no_order' }, 400);

    const admin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } },
    );

    const { data: order } = await admin
      .from('plus_orders')
      .select('order_number, user_id, sku, amount, status')
      .eq('order_number', order_number)
      .maybeSingle();

    /* An order we never created is not ours to honour, however well signed. */
    if (!order) { console.warn('callback for unknown order', order_number); return json({ ok: false }, 404); }

    if (!isPaidStatus(p.status)) {
      if (isFailedStatus(p.status)) await admin.from('plus_orders')
        .update({ status: 'failed', note: 'status=' + String(p.status) })
        .eq('order_number', order_number).neq('status', 'paid');
      return json({ ok: true });
    }

    /* The signed amount must match what we charged. A valid signature over a
       different number is still somebody paying RM1 for RM149 of programs. */
    const paid = Number(String(p.amount ?? '').replace(/[^\d.]/g, ''));
    if (!(paid >= Number(order.amount))) {
      console.warn('callback amount mismatch', order_number, paid, order.amount);
      await admin.from('plus_orders')
        .update({ status: 'failed', note: 'amount ' + paid + ' < ' + order.amount })
        .eq('order_number', order_number).neq('status', 'paid');
      return json({ ok: false, error: 'amount_mismatch' }, 400);
    }

    if (order.status === 'paid') return json({ ok: true, already: true });   // Bayarcash retries; do not double-grant

    await grant(admin, order.user_id, order.sku, order_number,
                String(p.transaction_id || p.id || ''));

    return json({ ok: true });

  } catch (e) {
    console.error('pay-callback crashed', e);
    return json({ ok: false }, 500);
  }
});
