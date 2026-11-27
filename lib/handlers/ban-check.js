import { cors, preflight } from '../../api/_lib/cors.js';
import { getBanInfo } from '../../api/_lib/store.js';

export default async function handler(req, res) {
  cors(res);
  if (preflight(req, res)) return;
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  const fp = req.headers['x-uwu-fp'] || req.query?.fp || '';
  const device = req.headers['x-uwu-device'] || req.query?.device || '';
  const browser = req.headers['x-uwu-browser'] || req.query?.browser || '';
  const info = await getBanInfo(ip, fp, device, browser);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ banned: info.banned, reason: info.reason || '' });
}
