import { preflight, cors } from '../../api/_lib/cors.js';
import { verifyRequest, rateLimitIp } from '../../api/_lib/security.js';
import { allocateExactTotal } from '../../api/_lib/store.js';

function readBody(req) {
  if (typeof req.body === 'string') return req.body;
  return JSON.stringify(req.body || {});
}

export default async function handler(req, res) {
  cors(res);
  if (preflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  if (!rateLimitIp(ip, 60000, 30)) return res.status(429).json({ error: 'rate_limit' });

  const raw = readBody(req);
  const check = verifyRequest(req, raw);
  if (!check.ok) return res.status(401).json({ error: check.error });

  let data;
  try { data = JSON.parse(raw); } catch { return res.status(400).json({ error: 'json' }); }

  const base = Number(data.baseTotal);
  if (!base || base < 1) return res.status(400).json({ error: 'base' });

  const orderId = data.orderId || `TMP-${Date.now()}`;
  const exactTotal = await allocateExactTotal(base, orderId);

  return res.status(200).json({
    ok: true,
    orderId,
    baseTotal: base,
    exactTotal,
    hint: 'Send the exact amount shown — cents identify your payment.'
  });
}
