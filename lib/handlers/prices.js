import { cors, preflight } from '../../api/_lib/cors.js';
import {
  getPrices,
  getPromos,
  getBanInfo,
  getIpMessage,
  getOnlineCount,
  getProductStats,
  getPromoUseCounts,
  listReviews,
  pingOnline
} from '../../api/_lib/store.js';

export default async function handler(req, res) {
  cors(res);
  if (preflight(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' });

  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  const fp = req.headers['x-uwu-fp'] || '';
  const device = req.headers['x-uwu-device'] || '';
  const browser = req.headers['x-uwu-browser'] || '';

  await pingOnline(ip, fp);

  const [prices, promos, banInfo, ipMsg, onlineCount, productStats, promoUses, reviews] = await Promise.all([
    getPrices(),
    getPromos(),
    getBanInfo(ip, fp, device, browser),
    getIpMessage(ip),
    getOnlineCount(),
    getProductStats(),
    getPromoUseCounts(),
    listReviews(40)
  ]);

  const promoList = {};
  for (const [k, p] of Object.entries(promos || {})) {
    if (p && p.enabled !== false) {
      const code = (p.code || '').toLowerCase();
      promoList[k] = {
        code: p.code,
        percent: p.percent,
        type: p.type || 'unlimited',
        maxUses: parseInt(p.maxUses, 10) || 0,
        uses: promoUses[code] || 0
      };
    }
  }

  const online = typeof onlineCount === 'object' ? onlineCount : { count: onlineCount, enabled: true };

  return res.status(200).json({
    prices,
    promos: promoList,
    banned: !!banInfo.banned,
    banReason: banInfo.reason || '',
    ipMessage: ipMsg?.enabled ? { ru: ipMsg.ru, en: ipMsg.en } : null,
    onlineCount: online.enabled ? online.count : null,
    onlineEnabled: online.enabled !== false,
    productStats,
    reviews
  });
}
