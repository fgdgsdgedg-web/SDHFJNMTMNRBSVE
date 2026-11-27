import { syncPendingOrders } from '../../api/_lib/telegram.js';

export default async function handler(req, res) {
  const auth = req.headers.authorization;
  if (process.env.CRON_SECRET && auth !== `Bearer ${process.env.CRON_SECRET}`) {
    if (req.headers['x-vercel-cron'] !== '1') return res.status(401).end();
  }
  const sent = await syncPendingOrders();
  return res.status(200).json({ ok: true, retried: sent });
}
