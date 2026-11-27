import crypto from 'crypto';
import { cors, preflight } from '../../api/_lib/cors.js';
import {
  listBans,
  setBan,
  removeBan,
  listAllOrders,
  listAwaitingOrders,
  updateOrder,
  getPromos,
  savePromos,
  getSiteBanner,
  saveSiteBanner,
  savePendingAdminLogin,
  getAdminSession,
  getPendingAdminLogin,
  DEFAULT_PROMOS,
  getPromoUseCounts,
  listUniqueDevices,
  listTickets,
  setIpMessage,
  clearIpMessage,
  getPrices,
  savePrices,
  hasRedis,
  listVisitors,
  getSitePromoAd,
  saveSitePromoAd,
  redisPing,
  getAdminLock,
  setAdminLock,
  clearAdminLock,
  refreshAdminLock,
  isBanned,
  getOrder,
  listReviews,
  saveReview,
  deleteReview,
  updateTicket,
  getSiteDisplayStats,
  saveSiteDisplayStats
} from '../../api/_lib/store.js';
import { notifyAdminLoginAttempt, notifyAdminIntrusionAttempt } from '../../api/_lib/notify-tg.js';
import { requestOrderConfirmPin } from '../../api/_lib/telegram.js';
import { adminPasswordExpected } from '../../api/_lib/admin-auth.js';

function readBody(req) {
  if (typeof req.body === 'string') return req.body;
  return JSON.stringify(req.body || {});
}

function authToken(req) {
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) return h.slice(7);
  return req.headers['x-admin-token'] || req.query?.token || '';
}

async function requireAdmin(req, res) {
  const token = authToken(req);
  if (!token) {
    res.status(401).json({ error: 'token' });
    return null;
  }
  const ses = await getAdminSession(token);
  if (!ses) {
    res.status(401).json({ error: 'session' });
    return null;
  }
  const lock = await getAdminLock();
  if (!lock || lock.token !== token) {
    res.status(401).json({ error: 'session_kicked', hint: 'Админка занята другой сессией' });
    return null;
  }
  await refreshAdminLock(token);
  return token;
}

export default async function handler(req, res) {
  cors(res);
  if (preflight(req, res)) return;

  const action = req.query?.action || 'info';

  if (action === 'info') {
    return res.status(200).json({ ok: true, redis: !!(process.env.UPSTASH_REDIS_REST_URL) });
  }

  if (action === 'login' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const pwd = String(data.password || '');
    const expected = adminPasswordExpected();
    if (!pwd || pwd !== expected) {
      return res.status(403).json({ error: 'password' });
    }
    const loginId = crypto.randomBytes(8).toString('hex');
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
    const fp = String(data.fp || '').slice(0, 64);
    if (await isBanned(ip, fp)) {
      return res.status(403).json({ error: 'banned' });
    }
    const lock = await getAdminLock();
    if (lock?.token) {
      const stale = Date.now() - new Date(lock.lastAt || lock.at || 0).getTime() > 45 * 60 * 1000;
      if (!stale && lock.ip && lock.ip !== ip) {
        await notifyAdminIntrusionAttempt({
          ip,
          country: data.country,
          device: data.device,
          browser: data.browser,
          fp,
          activeIp: lock.ip,
          when: data.when
        });
        return res.status(403).json({ error: 'admin_busy', hint: 'Админка уже открыта с другого IP' });
      }
      if (stale) await clearAdminLock();
    }
    await savePendingAdminLogin(loginId, {
      ip,
      fp,
      country: data.country,
      device: data.device,
      browser: data.browser,
      when: data.when || new Date().toISOString(),
      status: 'pending'
    });
    await notifyAdminLoginAttempt({
      loginId,
      ip,
      fp,
      country: data.country,
      device: data.device,
      browser: data.browser,
      when: data.when
    });
    return res.status(200).json({ ok: true, loginId, message: 'Approve login in Telegram bot' });
  }

  if (action === 'login-poll' && req.method === 'GET') {
    const loginId = req.query?.loginId;
    if (!loginId) return res.status(400).json({ error: 'loginId' });
    const pending = await getPendingAdminLogin(loginId);
    if (!pending) return res.status(404).json({ error: 'expired' });
    if (pending.status === 'approved' && pending.token) {
      return res.status(200).json({ ok: true, token: pending.token });
    }
    if (pending.status === 'denied') return res.status(403).json({ error: 'denied' });
    return res.status(200).json({ ok: false, status: 'pending' });
  }

  const token = await requireAdmin(req, res);
  if (!token) return;

  if (action === 'dashboard' && req.method === 'GET') {
    const [devices, bans, orders, awaiting, promos, siteBanner, sitePromoAd, tickets, promoUses, prices, visitorSample, reviews, displayStats] =
      await Promise.all([
        listUniqueDevices(5000),
        listBans(),
        listAllOrders(100),
        listAwaitingOrders(),
        getPromos(),
        getSiteBanner(),
        getSitePromoAd(),
        listTickets(80),
        getPromoUseCounts(),
        getPrices(),
        listVisitors(5),
        listReviews(80),
        getSiteDisplayStats()
      ]);
    const redisOk = hasRedis() ? await redisPing() : false;
    return res.status(200).json({
      devices,
      bans,
      orders,
      awaiting,
      promos: promos || DEFAULT_PROMOS,
      promoUses,
      siteBanner,
      sitePromoAd,
      tickets,
      reviews,
      prices,
      displayStats,
      redisConfigured: hasRedis(),
      redisOk,
      visitorLogCount: visitorSample.length,
      orderCount: orders.length,
      deviceCount: devices.length
    });
  }

  if (action === 'save-banner' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const ru = String(data.ru || '').slice(0, 500);
    const en = String(data.en || '').slice(0, 500);
    const banner = {
      enabled: !!data.enabled,
      mode: data.mode === 'strip' ? 'strip' : 'modal',
      blocking: data.blocking !== false,
      dismissible: !!data.dismissible,
      ru: ru || en,
      en: en || ru,
      link: String(data.link || 'https://t.me/uwuratbot').slice(0, 200),
      image: String(data.image || '').slice(0, 520000)
    };
    if (banner.enabled && !banner.ru && !banner.en && !banner.image) {
      return res.status(400).json({ error: 'banner_empty' });
    }
    await saveSiteBanner(banner);
    return res.status(200).json({ ok: true, siteBanner: banner });
  }

  if (action === 'save-promo-ad' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const img = String(data.image || '');
    const ad = {
      id: String(data.id || 'promo-' + Date.now().toString(36)),
      enabled: !!data.enabled,
      ru: String(data.ru || '').slice(0, 600),
      en: String(data.en || '').slice(0, 600),
      titleRu: String(data.titleRu || '').slice(0, 120),
      titleEn: String(data.titleEn || '').slice(0, 120),
      link: String(data.link || '').slice(0, 200),
      image: img.length > 520000 ? img.slice(0, 520000) : img,
      dismissible: data.dismissible !== false,
      showEveryVisit: data.showEveryVisit !== false,
      startsAt: data.startsAt || '',
      expiresAt: data.expiresAt || ''
    };
    await saveSitePromoAd(ad);
    return res.status(200).json({ ok: true, sitePromoAd: ad });
  }

  if (action === 'clear-promo-ad' && req.method === 'POST') {
    await saveSitePromoAd({
      enabled: false,
      ru: '',
      en: '',
      titleRu: '',
      titleEn: '',
      link: '',
      image: '',
      startsAt: '',
      expiresAt: ''
    });
    return res.status(200).json({ ok: true });
  }

  if (action === 'ban' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    if (!data.ip) return res.status(400).json({ error: 'ip' });
    const reason = String(data.reason || '').trim() || 'Нарушение правил';
    await setBan(data.ip, reason, { fp: data.fp, device: data.device, browser: data.browser });
    return res.status(200).json({ ok: true });
  }

  if (action === 'unban' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    await removeBan(data.ip);
    return res.status(200).json({ ok: true });
  }

  if (action === 'approve-order' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const existing = await getOrder(data.orderId);
    if (!existing) return res.status(404).json({ error: 'not_found' });
    if (existing.status !== 'pending') {
      return res.status(400).json({ error: 'already_processed', status: existing.status });
    }
    const message = String(data.message || '').trim();
    if (!message) return res.status(400).json({ error: 'message_required' });
    await updateOrder(data.orderId, { pendingAdminMessage: message });
    const tgRes = await requestOrderConfirmPin(data.orderId, message);
    return res.status(200).json({
      ok: true,
      pending_pin: true,
      hint: 'Введи 2837228337 в Telegram, затем оплата подтвердится',
      telegram: tgRes.ok
    });
  }

  if (action === 'reject-order' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const existing = await getOrder(data.orderId);
    if (!existing) return res.status(404).json({ error: 'not_found' });
    if (existing.status !== 'pending') {
      return res.status(400).json({ error: 'already_processed', status: existing.status });
    }
    const order = await updateOrder(data.orderId, {
      status: 'rejected',
      rejectedAt: new Date().toISOString(),
      adminMessage: data.message || 'Оплата не найдена. Напиши в поддержку с Order ID и TX hash.'
    });
    return res.status(200).json({ ok: true, order });
  }

  if (action === 'save-promos' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    await savePromos(data.promos || DEFAULT_PROMOS);
    return res.status(200).json({ ok: true });
  }

  if (action === 'promo-upsert' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const code = String(data.code || '').trim();
    const pctRaw = Number(data.percent);
    const percent = Math.min(90, Math.max(1, Number.isFinite(pctRaw) ? Math.round(pctRaw) : parseInt(data.percent, 10) || 0));
    if (!code) return res.status(400).json({ error: 'code_required' });
    if (percent < 1) return res.status(400).json({ error: 'percent_invalid' });
    let id = String(data.id || '').trim() || code.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!id) id = 'promo_' + Date.now().toString(36);
    const promos = { ...(await getPromos() || DEFAULT_PROMOS) };
    const maxUses = parseInt(data.maxUses, 10) || 0;
    promos[id] = {
      code,
      percent,
      type: data.type || 'unlimited',
      enabled: data.enabled !== false,
      maxUses: maxUses > 0 ? maxUses : 0
    };
    await savePromos(promos);
    return res.status(200).json({ ok: true, id, promos });
  }

  if (action === 'promo-toggle' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const promos = await getPromos() || {};
    if (promos[data.id]) {
      promos[data.id].enabled = data.enabled !== false;
      await savePromos(promos);
    }
    return res.status(200).json({ ok: true });
  }

  if (action === 'save-prices' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    await savePrices(data.prices || {});
    return res.status(200).json({ ok: true });
  }

  if (action === 'save-display-stats' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const saved = await saveSiteDisplayStats(data.displayStats || data);
    return res.status(200).json({ ok: true, displayStats: saved });
  }

  if (action === 'ip-message' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    if (!data.ip) return res.status(400).json({ error: 'ip' });
    if (data.clear) {
      await clearIpMessage(data.ip);
    } else {
      await setIpMessage(data.ip, {
        enabled: !!data.enabled,
        ru: data.ru,
        en: data.en
      });
    }
    return res.status(200).json({ ok: true });
  }

  if (action === 'ticket-close' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const t = await updateTicket(data.id, { status: 'closed', closedAt: new Date().toISOString() });
    return res.status(200).json({ ok: true, ticket: t });
  }

  if (action === 'ticket-reply' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const t = await updateTicket(data.id, {
      adminReply: String(data.reply || '').slice(0, 600),
      status: data.close ? 'closed' : 'replied',
      repliedAt: new Date().toISOString()
    });
    return res.status(200).json({ ok: true, ticket: t });
  }

  if (action === 'review-add' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    const review = await saveReview({
      productId: data.productId,
      nick: data.nick,
      stars: data.stars,
      text: data.text,
      image: data.image,
      source: 'admin'
    });
    return res.status(200).json({ ok: true, review });
  }

  if (action === 'review-delete' && req.method === 'POST') {
    let data;
    try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }
    await deleteReview(data.id);
    return res.status(200).json({ ok: true });
  }

  if (action === 'heartbeat' && req.method === 'POST') {
    const lock = await getAdminLock();
    if (lock?.token === token) {
      await refreshAdminLock(token);
      return res.status(200).json({ ok: true });
    }
    return res.status(401).json({ error: 'session_kicked' });
  }

  if (action === 'logout' && req.method === 'POST') {
    const lock = await getAdminLock();
    if (lock?.token === token) await clearAdminLock();
    return res.status(200).json({ ok: true });
  }

  if (action === 'clear-banner' && req.method === 'POST') {
    await saveSiteBanner({
      enabled: false,
      mode: 'modal',
      blocking: true,
      dismissible: false,
      ru: '',
      en: '',
      link: 'https://t.me/uwuratbot',
      image: ''
    });
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: 'action' });
}
