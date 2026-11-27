import { preflight, cors } from '../../api/_lib/cors.js';
import { verifyRequest, rateLimitIp } from '../../api/_lib/security.js';

const PAY_ADDR = {
  btc: 'bc1qhc6cxtmw8pskz89hqau7tje7qqhk8p6djpsqde',
  usdt: 'TJ1EmfdNTkTQbuYoErvhpkWEMm7CNSsmf7'
};

const RATES = {
  btc: parseFloat(process.env.RATE_BTC_USD || '97000'),
  usdt: 1
};

function readBody(req) {
  if (typeof req.body === 'string') return req.body;
  return JSON.stringify(req.body || {});
}

async function verifyBtc(hash, expectedUsd) {
  const r = await fetch('https://mempool.space/api/tx/' + encodeURIComponent(hash));
  if (!r.ok) return { status: 'not_found', message: 'Transaction not found on Bitcoin network.' };
  const tx = await r.json();
  const addr = PAY_ADDR.btc.toLowerCase();
  let sats = 0;
  for (const o of tx.vout || []) {
    const a = (o.scriptpubkey_address || '').toLowerCase();
    if (a === addr) sats += o.value || 0;
  }
  if (!sats) return { status: 'wrong_address', message: 'TX found but no payment to our BTC address.' };
  const btc = sats / 1e8;
  const usd = btc * RATES.btc;
  const conf = tx.status?.confirmed ? (tx.status.block_height ? 'confirmed' : 'confirmed') : 'pending';
  const minUsd = expectedUsd * 0.95;
  if (usd + 0.01 < minUsd) {
    return { status: 'wrong_amount', message: `Paid ~$${usd.toFixed(2)}, expected ~$${expectedUsd}.`, btc, usd, confirmations: conf };
  }
  return { status: conf === 'confirmed' ? 'matched' : 'pending', message: conf === 'confirmed' ? 'Transaction found. Payment verification in progress.' : 'Transaction seen in mempool — amount OK, waiting confirmations.', btc, usd, confirmations: conf };
}

async function verifyUsdt(hash, expectedUsd) {
  const r = await fetch('https://apilist.tronscanapi.com/api/transaction-info?hash=' + encodeURIComponent(hash));
  if (!r.ok) return { status: 'not_found', message: 'Transaction not found on TRON.' };
  const data = await r.json();
  if (!data || data.contractRet !== 'SUCCESS') {
    return { status: 'pending', message: 'TX found but not confirmed yet on TRON.' };
  }
  const addr = PAY_ADDR.usdt;
  const trc20 = (data.trc20TransferInfo || []).find(t =>
    (t.to_address || '').toLowerCase() === addr.toLowerCase() ||
    (t.toAddress || '') === addr
  );
  if (!trc20) return { status: 'wrong_address', message: 'TX found but no USDT TRC20 to our wallet.' };
  const amount = parseFloat(trc20.amount_str || trc20.amount || 0) / Math.pow(10, parseInt(trc20.decimals || '6', 10));
  if (amount + 0.01 < expectedUsd * 0.95) {
    return { status: 'wrong_amount', message: `Paid ~$${amount.toFixed(2)} USDT, expected ~$${expectedUsd}.`, usd: amount };
  }
  return { status: 'matched', message: 'Transaction found. Payment verification in progress.', usd: amount, confirmations: 'confirmed' };
}

export default async function handler(req, res) {
  cors(res);
  if (preflight(req, res)) return;
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  if (!rateLimitIp(ip, 60000, 20)) return res.status(429).json({ error: 'rate_limit' });

  const raw = readBody(req);
  const check = verifyRequest(req, raw);
  if (!check.ok) return res.status(401).json({ error: check.error });

  let body;
  try { body = JSON.parse(raw); } catch { return res.status(400).json({ error: 'json' }); }

  const { payment, txHash, expectedUsd } = body;
  if (!payment || !txHash || !expectedUsd) return res.status(400).json({ error: 'fields' });

  const hash = String(txHash).trim();
  if (hash.length < 8) return res.status(400).json({ error: 'hash' });

  let result;
  try {
    if (payment === 'btc') result = await verifyBtc(hash, Number(expectedUsd));
    else if (payment === 'usdt') result = await verifyUsdt(hash, Number(expectedUsd));
    else result = { status: 'unsupported', message: 'Auto-check available for BTC and USDT (TRC20) only.' };
  } catch (e) {
    result = { status: 'error', message: 'Explorer API unavailable. TX saved for manual review.' };
  }

  return res.status(200).json({ ok: true, ...result });
}
