import { cors, preflight } from '../../api/_lib/cors.js';

const DEFAULT = {
  overall: 'online',
  updatedAt: new Date().toISOString(),
  message: 'All systems operational.',
  services: [
    { id: 'c2', name: 'C2 / Panel', status: 'online', note: 'Listener & builder operational' },
    { id: 'builder', name: 'Builder', status: 'online', note: 'Latest build profiles active' },
    { id: 'shop', name: 'Shop & checkout', status: 'online', note: 'Crypto checkout available' },
    { id: 'support', name: 'Support', status: 'online', note: 'Telegram @NightWave_Coder' }
  ]
};

export default async function handler(req, res) {
  cors(res);
  if (preflight(req, res)) return;

  let data = DEFAULT;
  if (process.env.STATUS_JSON) {
    try { data = { ...DEFAULT, ...JSON.parse(process.env.STATUS_JSON) }; } catch { /* */ }
  }

  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
  return res.status(200).json(data);
}
