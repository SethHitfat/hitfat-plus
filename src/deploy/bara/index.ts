/* ═══════════════════════════════════════════════════════════════
   HITFAT+ · bara
   Bara, the weight-loss coach of HITFAT+ VIP (64-plus-bara.sql).

     action 'status'   may this account in, until when, and today's count
     action 'chat'     one message: an answer, video cards, schedule moves
     action 'checkin'  yesterday's workout, food and weight: a short review
     action 'usage'    tokens and cost for each member (admins only)

   Who may call it: while BARA_LIVE is false, only the ids in plus_settings
   'bara_admin_ids'. After that anyone signed in: a live VIP pass (vip_3m,
   vip_6m, vip_12m) has the full coach, and without one there are 5 messages
   a month to try it. An admin sends as:'free' to see what a member sees. The app hiding the door is a courtesy; this is what says no.

   20 messages and 3 check-ins a Malaysian day. A failed answer is not
   counted against the member, but its tokens are still logged.

   Deploy:  supabase functions deploy bara
   Secrets: ANTHROPIC_API_KEY (already set, shared with scan-food)
            BARA_MODEL is optional
   ═══════════════════════════════════════════════════════════════ */

import { createClient } from 'jsr:@supabase/supabase-js@2';
import Anthropic from 'npm:@anthropic-ai/sdk@1.21.0';
import { ask, check, clean, cost, redFlag, SCHEMA, SYSTEM, type Reply } from './brain.ts';

const BARA_LIVE = false;
const VIP = ['vip_3m', 'vip_6m', 'vip_12m'];
const CAP = { chat: 20, checkin: 3 }, TRIES = 60;
const FREE = 5, FREE_TRIES = 15;                                 // messages a month without VIP
const MODEL = Deno.env.get('BARA_MODEL') || 'claude-sonnet-5-5';   // as scan-food and ai-coach

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  try {
    const auth = req.headers.get('Authorization') || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (!token) return json({ error: 'Log masuk dulu.', code: 'auth' }, 401);
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } });
    const { data: ud } = await db.auth.getUser(token);
    const uid = ud?.user?.id;
    if (!uid) return json({ error: 'Log masuk dulu.', code: 'auth' }, 401);

    const raw = await req.text();
    if (raw.length > 20000) return json({ error: 'Mesej terlalu panjang.' }, 413);
    // deno-lint-ignore no-explicit-any
    let body: any = null;
    try { body = JSON.parse(raw); } catch { /* below */ }
    if (!body || typeof body !== 'object') return json({ error: 'Bad request' }, 400);
    const action = String(body.action || '');

    /* ── who may ── */
    const [ids, ent] = await Promise.all([
      db.from('plus_settings').select('value').eq('key', 'bara_admin_ids').maybeSingle(),
      db.from('plus_entitlements').select('sku,expires_at').eq('user_id', uid).in('sku', VIP)
        .gt('expires_at', new Date().toISOString()).order('expires_at', { ascending: false }).limit(1).maybeSingle(),
    ]);
    if (ids.error || ent.error) throw new Error('access: ' + (ids.error || ent.error)!.message);
    const admin = String(ids.data?.value || '').split(/[\s,]+/).includes(uid);
    const vip = ent.data ? { sku: ent.data.sku, until: ent.data.expires_at } : null;
    const open = BARA_LIVE || admin;
    const mode = !open ? null : vip ? 'vip' : admin && body.as !== 'free' ? 'admin' : 'free';
    const free = mode === 'free', cap = free ? FREE : CAP.chat;

    if (action === 'status') {
      const { data: d, error } = await db.rpc('plus_bara_today', { p_user: uid });
      if (error) throw new Error('today: ' + error.message);
      return json({ ok: true, live: BARA_LIVE, allowed: open, mode, admin, vip, used: free ? d.month : d.chat, cap });
    }
    if (!open) return json({ error: 'Bara untuk ahli HITFAT+ VIP.', code: 'vip' }, 403);

    if (action === 'usage') {
      if (!admin) return json({ error: 'Admin sahaja.' }, 403);
      const { data, error } = await db.rpc('plus_bara_usage', { p_days: 30 });
      if (error) throw new Error('usage: ' + error.message);
      return json({ ok: true, days: 30, rows: data });
    }
    if (action !== 'chat' && action !== 'checkin') return json({ error: 'Bad request' }, 400);

    const ci = action === 'checkin' ? check(body.check) : null;
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    if (action === 'checkin' ? !ci : !text) return json({ error: 'Mesej kosong.' }, 400);

    /* a red flag never waits for the model, and never costs a message */
    const flag = redFlag(ci ? ci.note : text);
    if (flag) {
      const { data: d } = await db.rpc('plus_bara_today', { p_user: uid });
      return json({ ok: true, reply: flag, used: (free ? d?.month : d?.chat) ?? null, cap });
    }
    if (free && action === 'checkin') return json({ error: 'Ulasan check-in untuk ahli VIP.', code: 'vip' }, 403);

    const { data: took, error: te } = await db.rpc('plus_bara_take',
      { p_user: uid, p_kind: action, p_cap: free ? FREE : CAP[action], p_tries: free ? FREE_TRIES : TRIES, p_month: free });
    if (te) throw new Error('take: ' + te.message);
    if (!took.ok) {
      const full = took.why === 'cap';
      return json({
        code: full && free ? 'free' : 'cap', used: action === 'chat' && full ? cap : null, cap,
        error: !full ? 'Terlalu banyak cubaan hari ni. Cuba lagi esok.'
          : free ? `${FREE} mesej percuma bulan ni dah habis. Langgan VIP untuk terus sembang dengan Bara.`
          : action === 'chat' ? `Had ${CAP.chat} mesej hari ni dah habis. Esok had baru. Check-in harian masih boleh, tak dikira dalam had.`
          : 'Check-in hari ni dah cukup. Jumpa esok pagi.',
      }, 429);
    }

    /* ── ask Bara ── */
    const u = { input: 0, output: 0, write: 0, read: 0 };
    let reply: Reply | null = null;
    try {
      const key = Deno.env.get('ANTHROPIC_API_KEY');
      if (!key) throw new Error('ANTHROPIC_API_KEY is not set');
      const claude = new Anthropic({ apiKey: key, timeout: 30_000, maxRetries: 1 });
      const m = await claude.messages.create({
        model: MODEL, max_tokens: 4000,
        system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
        output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
        messages: [{ role: 'user', content: ask(body, ci) }],
      });
      u.input = m.usage.input_tokens; u.output = m.usage.output_tokens;
      u.write = m.usage.cache_creation_input_tokens || 0; u.read = m.usage.cache_read_input_tokens || 0;
      if (m.stop_reason === 'end_turn') {
        const t = m.content.map((c) => (c.type === 'text' ? c.text : '')).join('');
        reply = clean(JSON.parse(t), body, ci);
      }
      if (!reply) console.error('bara: no usable answer', m.stop_reason);
    } catch (e) { console.error('bara: model', e instanceof Error ? e.message.slice(0, 300) : e); }

    const { error: le } = await db.from('plus_bara_log').update({
      status: reply ? 'ok' : 'failed', model: MODEL, input_tokens: u.input, output_tokens: u.output,
      cache_write_tokens: u.write, cache_read_tokens: u.read, cost_usd: cost(MODEL, u),
      finished_at: new Date().toISOString(),
    }).eq('id', took.id);
    if (le) console.error('bara: log', le.message);

    if (!reply) return json({ error: 'Bara tak dapat jawab sekarang. Cuba lagi sekejap. Mesej ni tak dikira.', code: 'busy' }, 502);
    return json({ ok: true, reply, used: action === 'chat' ? took.used : null, cap });
  } catch (e) {
    console.error('bara', e instanceof Error ? e.message : e);
    return json({ error: 'Bara tak dapat dihubungi sekarang. Cuba lagi sekejap.' }, 500);
  }
});
