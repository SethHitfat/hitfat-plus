/* ═══════════════════════════════════════════════════════════════
   HITFAT+ · plus-perk
   A partner's code for HITFAT's own members (1 Jan 2027): REDLINE KL
   2027, the Gym Access window.

   POST {}   →  { show:false }                    nothing for this account
                { show:true, state:'ended' }      a class member whose
                                                  membership has run out
                { show:true, state:'active', code, url }

   Who gets the code: a member connected to HITFAT OS with a RUNNING
   Active, Ladies Only, Mens Only or HYROX membership. Personal coaching
   and small group do not. OS decides (plus_status), never the app.

   This repository is public, so the code and the link are NOT here. They
   are one row in plus_settings, key 'perk_redline', which only the
   service role can read:
     { "live": false, "code": "...", "url": "https://...", "closes": "<iso>" }
   live:false → nobody but the accounts in 'cm_admin_ids', who see it as a
   member would, to check it. After "closes" it answers show:false.

   Deploy:  supabase functions deploy plus-perk   (JWT verified)
   ═══════════════════════════════════════════════════════════════ */

import { createClient } from 'jsr:@supabase/supabase-js@2';

const OS_URL = 'https://ddcmfbaidkrqpeckmzou.supabase.co';
/* public by design, as in plus-class; the bridge key is what protects OS */
const OS_ANON = '__OS_ANON__';
const CATS = ['Membership', 'Ladies', 'Mens', 'HYROX'];

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status,
    headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const auth = req.headers.get('Authorization') || '';
    const jwt = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    if (!jwt) return json({ error: 'Sign in first.' }, 401);
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } });
    const { data: u, error: uErr } = await admin.auth.getUser(jwt);
    if (uErr || !u || !u.user) return json({ error: 'Sign in first.' }, 401);
    const uid = u.user.id;

    const { data: rows } = await admin.from('plus_settings').select('key, value')
      .in('key', ['perk_redline', 'cm_admin_ids', 'os_bridge_key']);
    const S: Record<string, string> = {};
    (rows || []).forEach((r: any) => { S[r.key] = String(r.value || ''); });
    let P: any = null;
    try { P = JSON.parse(S.perk_redline || 'null'); } catch (_) { P = null; }
    const closes = P ? Date.parse(P.closes) : NaN;
    if (!P || !P.code || !P.url || !isFinite(closes) || Date.now() >= closes) return json({ show: false });

    const give = { show: true, state: 'active', code: P.code, url: P.url };
    if (P.live !== true) {
      const isAdmin = String(S.cm_admin_ids || '').split(/[\s,]+/).includes(uid);
      return json(isAdmin ? { ...give, preview: true } : { show: false });
    }

    const r = await fetch(OS_URL + '/rest/v1/rpc/plus_status', {
      method: 'POST',
      headers: { apikey: OS_ANON, Authorization: 'Bearer ' + OS_ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_key: S.os_bridge_key, p_user: uid }),
    });
    if (!r.ok) throw new Error('os plus_status ' + r.status);
    const st = await r.json();
    const mine = ((st && st.linked && st.memberships) || []).filter((m: any) => CATS.includes(m.category));
    if (!mine.length) return json({ show: false });
    return json(mine.some((m: any) => m.active === true) ? give : { show: true, state: 'ended' });
  } catch (e) {
    console.error('plus-perk', e && (e as Error).message);
    return json({ error: 'failed' }, 500);
  }
});
