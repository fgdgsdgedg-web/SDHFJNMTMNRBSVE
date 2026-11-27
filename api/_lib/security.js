import crypto from 'crypto';

const MAX_AGE_MS = 5 * 60 * 1000;
const rateMap = new Map();

export function getSecret() {
  return process.env.UWU_NOTIFY_SECRET || 'UwU_S3c_R7nY4kP9mW2xQ6vL0hD5jF8';
}

export function signBody(body, ts, nonce) {
  const secret = getSecret();
  const payload = `${ts}.${nonce}.${typeof body === 'string' ? body : JSON.stringify(body)}`;
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

export function verifyRequest(req, rawBody) {
  const sig = req.headers['x-uwu-sig'];
  const ts = req.headers['x-uwu-ts'];
  const nonce = req.headers['x-uwu-nonce'];
  if (!sig || !ts || !nonce) return { ok: false, error: 'missing_headers' };
  const t = parseInt(ts, 10);
  if (!t || Math.abs(Date.now() - t) > MAX_AGE_MS) return { ok: false, error: 'expired' };
  const expected = signBody(rawBody, ts, nonce);
  try {
    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(expected, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return { ok: false, error: 'bad_sig' };
  } catch {
    return { ok: false, error: 'bad_sig' };
  }
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  const key = `${ip}:${nonce}`;
  if (rateMap.has(key)) return { ok: false, error: 'replay' };
  rateMap.set(key, Date.now());
  if (rateMap.size > 5000) {
    const now = Date.now();
    for (const [k, v] of rateMap) if (now - v > MAX_AGE_MS) rateMap.delete(k);
  }
  return { ok: true };
}

export function rateLimitIp(ip, windowMs = 60000, max = 30) {
  const now = Date.now();
  const k = `ip:${ip}`;
  const entry = rateMap.get(k) || { count: 0, start: now };
  if (now - entry.start > windowMs) {
    entry.count = 0;
    entry.start = now;
  }
  entry.count += 1;
  rateMap.set(k, entry);
  return entry.count <= max;
}

/** Per-bucket rate limit (e.g. tickets, admin_page). key = "bucket:ip" */
export function rateLimitBucket(bucket, ip, windowMs, max) {
  const now = Date.now();
  const k = `b:${bucket}:${ip}`;
  const entry = rateMap.get(k) || { count: 0, start: now };
  if (now - entry.start > windowMs) {
    entry.count = 0;
    entry.start = now;
  }
  entry.count += 1;
  rateMap.set(k, entry);
  return entry.count <= max;
}
