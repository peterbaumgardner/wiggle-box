/* Wiggle Box purchase check: a Cloudflare Worker that confirms a Google Play purchase and acknowledges it.
   Google Play refunds any purchase that is not acknowledged within 3 days, and a TWA cannot acknowledge by itself,
   so js/shop.js sends { sku, token } here after Google Play's purchase sheet closes, and again on every restore.

   It stores nothing and logs nothing: no IP, no token, no account. That keeps it to the "support for internal
   operations" use COPPA allows (have a lawyer confirm before launch; docs/PLAY_STORE.md).

   Setup (Peter's accounts; see android/README.md):
     1. Play Console > Setup > API access: link a Google Cloud project, make a service account, grant it
        "View financial data" and "Manage orders and subscriptions" for this app. Download its JSON key.
     2. npx wrangler deploy server/ack-worker.js --name wigglebox-ack
        npx wrangler secret put SA_EMAIL      (client_email from the key)
        npx wrangler secret put SA_KEY        (private_key from the key, the whole -----BEGIN PRIVATE KEY----- block)
        npx wrangler secret put PACKAGE       (io.github.peterbaumgardner.wigglebox)
        npx wrangler secret put ORIGIN        (https://peterbaumgardner.github.io, the app's origin)
     3. Put the worker's URL + /ack in js/shop.js CONFIG.ackUrl. */
const API = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications';
let cached = null; // { token, until }

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64uStr = s => b64u(new TextEncoder().encode(s));

async function accessToken(env) {
  if (cached && cached.until > Date.now() + 60000) return cached.token;
  const now = Math.floor(Date.now() / 1000);
  const head = b64uStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = b64uStr(JSON.stringify({ iss: env.SA_EMAIL, scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const pem = env.SA_KEY.replace(/\\n/g, '\n').replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + body));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + head + '.' + body + '.' + b64u(sig) });
  if (!r.ok) throw new Error('token');
  const j = await r.json();
  cached = { token: j.access_token, until: Date.now() + (j.expires_in || 3600) * 1000 };
  return cached.token;
}

export default {
  async fetch(req, env) {
    const cors = { 'access-control-allow-origin': env.ORIGIN || 'null', 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', vary: 'origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const no = (status, why) => new Response(JSON.stringify({ ok: false, why }), { status, headers: { ...cors, 'content-type': 'application/json' } });
    if (req.method !== 'POST' || new URL(req.url).pathname !== '/ack') return no(404, 'not found');
    let sku, token;
    try { ({ sku, token } = await req.json()) } catch { return no(400, 'bad body') }
    if (!/^wb_[a-z]{2,20}$/.test(sku || '') || !/^[A-Za-z0-9._-]{20,600}$/.test(token || '')) return no(400, 'bad purchase');
    try {
      const auth = { authorization: 'Bearer ' + await accessToken(env) };
      const at = `${API}/${encodeURIComponent(env.PACKAGE)}/purchases/products/${sku}/tokens/${encodeURIComponent(token)}`;
      const g = await fetch(at, { headers: auth });
      if (!g.ok) return no(402, 'not found at Google Play');
      const p = await g.json();
      if (p.purchaseState !== 0) return no(402, 'not purchased');          // 0 purchased, 1 cancelled, 2 pending
      if (p.acknowledgementState !== 1) {
        const a = await fetch(at + ':acknowledge', { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: '{}' });
        if (!a.ok) return no(502, 'acknowledge failed');
      }
      return new Response(JSON.stringify({ ok: true }), { headers: { ...cors, 'content-type': 'application/json' } });
    } catch { return no(502, 'Google Play unreachable') }
  },
};
