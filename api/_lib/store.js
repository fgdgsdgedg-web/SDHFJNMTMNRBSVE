const mem = {
  orders: {},
  pendingTg: [],
  visitors: [],
  bans: {},
  promos: null,
  promoUses: {},
  tickets: [],
  ipMessages: {},
  prices: null,
  adminSessions: {},
  pendingAdmin: {},
  adminLock: null,
  banFingerprints: {},
  banDevices: {},
  banMeta: {},
  tgPinPending: {},
  reviews: [],
  productSales: {},
  onlineBeats: [],
  siteBanner: {
    enabled: false,
    mode: 'modal',
    blocking: true,
    dismissible: false,
    en: '',
    ru: '',
    link: 'https://t.me/uwuratbot',
    image: ''
  },
  sitePromoAd: {
    enabled: false,
    ru: '',
    en: '',
    titleRu: '',
    titleEn: '',
    link: '',
    image: '',
    startsAt: '',
    expiresAt: ''
  },
  displayStats: null
};

const PRODUCT_STAT_IDS = ['UWU-001', 'UWU-002', 'UWU-003', 'UWU-004', 'UWU-BND01'];

export const DEFAULT_DISPLAY_STATS = {
  online: { enabled: true, boost: 0, fixed: '' },
  products: Object.fromEntries(PRODUCT_STAT_IDS.map(id => [id, {
    showSales: true,
    showReviews: true,
    salesBoost: 0,
    salesFixed: '',
    reviewsBoost: 0,
    reviewsFixed: ''
  }]))
};

function redisEnv() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

export function hasRedis() {
  return !!redisEnv();
}

const REDIS_CMD_WHITELIST = new Set([
  'get', 'set', 'del', 'incr', 'lpush', 'ltrim', 'lrange', 'sadd', 'srem', 'smembers', 'keys', 'ping', 'expire'
]);

async function redisCmd(cmd, ...args) {
  const cfg = redisEnv();
  if (!cfg) return null;
  const c = String(cmd || '').toLowerCase();
  if (!REDIS_CMD_WHITELIST.has(c)) return null;
  const path = [c, ...args].map(a => encodeURIComponent(String(a))).join('/');
  const r = await fetch(`${cfg.url}/${path}`, {
    headers: { Authorization: `Bearer ${cfg.token}` }
  });
  if (!r.ok) return null;
  const j = await r.json();
  return j.result;
}

const DEFAULT_PROMOS = {
  uwurat: { code: 'UwURAT', percent: 10, type: 'unlimited', enabled: true },
  wavesouls2837: { code: 'WaveSouls2837', percent: 5, type: 'unlimited', enabled: true },
  babijon: { code: 'babijon', percent: 15, type: 'unlimited', enabled: true },
  uwupay: { code: 'UwUPay', percent: 5, type: 'first_order_ip', enabled: true },
  uwubundle10: { code: 'UwUBundle10', percent: 10, type: 'bundle', enabled: true }
};

export async function saveOrder(order) {
  const key = `order:${order.orderId}`;
  const val = JSON.stringify(order);
  const ok = await redisCmd('set', key, val);
  if (ok !== null) {
    await redisCmd('sadd', 'orders:all', order.orderId);
    if (order.status === 'pending') await redisCmd('sadd', 'orders:awaiting', order.orderId);
    return true;
  }
  mem.orders[order.orderId] = order;
  if (!mem.pendingTg.includes(order.orderId)) mem.pendingTg.push(order.orderId);
  return false;
}

export async function getOrder(orderId) {
  const raw = await redisCmd('get', `order:${orderId}`);
  if (raw) {
    try { return JSON.parse(raw); } catch { /* */ }
  }
  return mem.orders[orderId] || null;
}

export async function updateOrder(orderId, patch) {
  const o = await getOrder(orderId);
  if (!o) return null;
  const next = { ...o, ...patch, updatedAt: new Date().toISOString() };
  await saveOrder(next);
  if (next.status !== 'pending') {
    await redisCmd('srem', 'orders:awaiting', orderId);
  }
  if (patch.status === 'confirmed' && o.status !== 'confirmed') {
    await incrementProductSales(next);
  }
  return next;
}

export async function listAwaitingOrders() {
  let ids = await redisCmd('smembers', 'orders:awaiting');
  if (!ids || !ids.length) {
    const all = await listAllOrders(200);
    return all.filter(o => o.status === 'pending');
  }
  const out = [];
  for (const id of ids) {
    const o = await getOrder(id);
    if (o && o.status === 'pending') out.push(o);
  }
  return out;
}

export async function redisPing() {
  const r = await redisCmd('ping');
  return r === 'PONG';
}

async function discoverOrderIds(scanLimit = 250) {
  let ids = await redisCmd('smembers', 'orders:all');
  if (ids && Array.isArray(ids) && ids.length) return [...new Set(ids)];

  if (!hasRedis()) return Object.keys(mem.orders);

  const keys = await redisCmd('keys', 'order:*');
  if (!keys || !Array.isArray(keys)) return ids || [];

  const found = new Set();
  for (const key of keys.slice(0, scanLimit)) {
    const id = String(key).replace(/^order:/, '');
    if (!id || id.startsWith('amount:')) continue;
    const o = await getOrder(id);
    if (!o?.orderId) continue;
    found.add(o.orderId);
    await redisCmd('sadd', 'orders:all', o.orderId);
    if (o.status === 'pending') await redisCmd('sadd', 'orders:awaiting', o.orderId);
  }
  return [...found];
}

export async function listAllOrders(limit = 100) {
  const ids = await discoverOrderIds(limit * 3);
  if (ids.length) {
    const out = [];
    const slice = ids.slice(-limit);
    for (const id of slice) {
      const o = await getOrder(id);
      if (o) out.push(o);
    }
    return out.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }
  if (hasRedis()) return [];
  return Object.values(mem.orders)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, limit);
}

export async function listPendingTelegram() {
  const ids = await redisCmd('smembers', 'tg:pending');
  if (ids && Array.isArray(ids)) return ids;
  return [...mem.pendingTg];
}

export async function markTelegramSent(orderId) {
  await redisCmd('srem', 'tg:pending', orderId);
  mem.pendingTg = mem.pendingTg.filter(id => id !== orderId);
}

export async function queueTelegram(orderId) {
  await redisCmd('sadd', 'tg:pending', orderId);
  if (!mem.pendingTg.includes(orderId)) mem.pendingTg.push(orderId);
}

export async function logVisit(v) {
  const entry = { ...v, at: new Date().toISOString() };
  const raw = await redisCmd('lpush', 'visitors:log', JSON.stringify(entry));
  if (raw !== null) {
    await redisCmd('ltrim', 'visitors:log', 0, 499);
    if (v.ip && v.ip !== 'unknown') {
      await redisCmd('set', `visitor:last:${v.ip}`, JSON.stringify(entry));
      await redisCmd('sadd', 'visitors:ips', v.ip);
      if (v.fp) await redisCmd('sadd', `visitors:fps:${v.ip}`, String(v.fp).slice(0, 64));
    }
    return true;
  }
  mem.visitors.unshift(entry);
  if (mem.visitors.length > 500) mem.visitors.length = 500;
  return false;
}

function parseBanPayload(raw) {
  if (!raw) return { banned: false, reason: '' };
  try {
    const j = JSON.parse(raw);
    return { banned: true, reason: j.reason || 'Доступ ограничен' };
  } catch {
    return { banned: true, reason: String(raw) || 'Доступ ограничен' };
  }
}

export function deviceBanKey(ip, device, browser) {
  const raw = `${ip || ''}|${device || ''}|${browser || ''}`;
  let h = 0;
  for (let i = 0; i < raw.length; i++) h = ((h << 5) - h + raw.charCodeAt(i)) | 0;
  return 'd' + Math.abs(h).toString(36);
}

export async function getFingerprintsForIp(ip) {
  if (!ip || ip === 'unknown') return [];
  const fps = await redisCmd('smembers', `visitors:fps:${ip}`);
  if (fps && Array.isArray(fps) && fps.length) return [...new Set(fps)];
  const set = new Set();
  for (const v of await listVisitors(500)) {
    if (v.ip === ip && v.fp) set.add(String(v.fp).slice(0, 64));
  }
  return [...set];
}

export async function getBanInfo(ip, fp, device, browser) {
  if (fp) {
    const fv = await redisCmd('get', `ban:fp:${fp}`);
    if (fv) return parseBanPayload(fv);
    if (mem.banFingerprints?.[fp]) return { banned: true, reason: mem.banFingerprints[fp] };
  }
  const dk = deviceBanKey(ip, device, browser);
  if (dk) {
    const dv = await redisCmd('get', `ban:dev:${dk}`);
    if (dv) return parseBanPayload(dv);
    if (mem.banDevices?.[dk]) return { banned: true, reason: mem.banDevices[dk] };
  }
  if (ip && ip !== 'unknown') {
    const v = await redisCmd('get', `ban:${ip}`);
    if (v) return parseBanPayload(v);
    if (mem.bans[ip]) return { banned: true, reason: mem.bans[ip] };
  }
  return { banned: false, reason: '' };
}

async function listVisitorsFromIpSet(limit = 5000) {
  let ips = await redisCmd('smembers', 'visitors:ips');
  if (!ips || !Array.isArray(ips) || !ips.length) {
    const keys = await redisCmd('keys', 'visitor:last:*');
    if (keys && Array.isArray(keys) && keys.length) {
      ips = keys.map(k => String(k).replace(/^visitor:last:/, ''));
    }
  }
  if (!ips || !Array.isArray(ips) || !ips.length) return [];
  const out = [];
  for (const ip of ips) {
    const raw = await redisCmd('get', `visitor:last:${ip}`);
    if (!raw) continue;
    try { out.push(JSON.parse(raw)); } catch { /* */ }
  }
  return out.sort((a, b) => (b.at || '').localeCompare(a.at || '')).slice(0, limit);
}

export async function listVisitors(limit = 100) {
  const rows = await redisCmd('lrange', 'visitors:log', 0, limit - 1);
  if (rows && Array.isArray(rows)) {
    const parsed = rows.map(r => { try { return JSON.parse(r); } catch { return null; } }).filter(Boolean);
    if (parsed.length) return parsed;
    if (hasRedis()) return listVisitorsFromIpSet(limit);
    return [];
  }
  if (hasRedis()) {
    const fromIps = await listVisitorsFromIpSet(limit);
    if (fromIps.length) return fromIps;
    return [];
  }
  return mem.visitors.slice(0, limit);
}

export async function isBanned(ip, fp, device, browser) {
  const info = await getBanInfo(ip, fp, device, browser);
  return info.banned;
}

export async function setBan(ip, reason = '', meta = {}) {
  if (!ip || ip === 'unknown') return;
  const payload = JSON.stringify({
    reason: reason || 'Доступ ограничен',
    at: new Date().toISOString(),
    device: meta.device || '',
    browser: meta.browser || '',
    fp: meta.fp || '',
    ip
  });
  const fps = new Set();
  if (meta.fp) fps.add(String(meta.fp).slice(0, 64));
  for (const f of await getFingerprintsForIp(ip)) fps.add(f);

  const devKeys = new Set();
  if (meta.device || meta.browser) devKeys.add(deviceBanKey(ip, meta.device, meta.browser));
  for (const v of await listVisitors(500)) {
    if (v.ip === ip) {
      if (v.fp) fps.add(String(v.fp).slice(0, 64));
      devKeys.add(deviceBanKey(ip, v.device, v.browser));
    }
  }

  await redisCmd('set', `ban:${ip}`, payload);
  await redisCmd('sadd', 'bans:list', ip);
  mem.bans[ip] = reason || 'Доступ ограничен';

  mem.banFingerprints = mem.banFingerprints || {};
  mem.banDevices = mem.banDevices || {};
  for (const fp of fps) {
    await redisCmd('set', `ban:fp:${fp}`, payload);
    await redisCmd('sadd', 'bans:fp', fp);
    mem.banFingerprints[fp] = reason || 'Доступ ограничен';
  }
  for (const dk of devKeys) {
    await redisCmd('set', `ban:dev:${dk}`, payload);
    mem.banDevices[dk] = reason || 'Доступ ограничен';
  }
  await redisCmd('set', `ban:meta:${ip}`, JSON.stringify({ fps: [...fps], devKeys: [...devKeys] }));
  mem.banMeta = mem.banMeta || {};
  mem.banMeta[ip] = { fps: [...fps], devKeys: [...devKeys] };
}

export async function removeBan(ip) {
  const raw = await redisCmd('get', `ban:meta:${ip}`);
  let meta = mem.banMeta?.[ip];
  if (raw) {
    try { meta = JSON.parse(raw); } catch { /* */ }
  }
  if (meta) {
    for (const fp of meta.fps || []) {
      await redisCmd('del', `ban:fp:${fp}`);
      await redisCmd('srem', 'bans:fp', fp);
      delete mem.banFingerprints?.[fp];
    }
    for (const dk of meta.devKeys || []) {
      await redisCmd('del', `ban:dev:${dk}`);
      delete mem.banDevices?.[dk];
    }
  }
  await redisCmd('del', `ban:meta:${ip}`);
  await redisCmd('del', `ban:${ip}`);
  await redisCmd('srem', 'bans:list', ip);
  delete mem.bans[ip];
  delete mem.banMeta?.[ip];
}

export async function setTgPinPending(chatId, data) {
  const id = String(chatId || '');
  if (!id) return;
  const payload = { ...data, at: new Date().toISOString() };
  const raw = JSON.stringify(payload);
  await redisCmd('set', `tg:pin:${id}`, raw);
  await redisCmd('expire', `tg:pin:${id}`, 600);
  mem.tgPinPending = mem.tgPinPending || {};
  mem.tgPinPending[id] = payload;
}

export async function getTgPinPending(chatId) {
  const id = String(chatId || '');
  if (!id) return null;
  const raw = await redisCmd('get', `tg:pin:${id}`);
  if (raw) {
    try { return JSON.parse(raw); } catch { /* */ }
  }
  return mem.tgPinPending?.[id] || null;
}

export async function clearTgPinPending(chatId) {
  const id = String(chatId || '');
  if (!id) return;
  await redisCmd('del', `tg:pin:${id}`);
  delete mem.tgPinPending?.[id];
}

export async function listBans() {
  const ips = await redisCmd('smembers', 'bans:list');
  if (ips && Array.isArray(ips)) {
    const out = [];
    for (const ip of ips) {
      const raw = await redisCmd('get', `ban:${ip}`);
      let reason = '';
      try { reason = JSON.parse(raw || '{}').reason || ''; } catch { /* */ }
      out.push({ ip, reason });
    }
    return out;
  }
  return Object.entries(mem.bans).map(([ip, reason]) => ({ ip, reason }));
}

export async function getPromos() {
  const raw = await redisCmd('get', 'promos:all');
  if (raw) {
    try {
      const p = JSON.parse(raw);
      if (p && typeof p === 'object' && !Array.isArray(p)) return p;
    } catch { /* */ }
  }
  if (!mem.promos) mem.promos = { ...DEFAULT_PROMOS };
  return mem.promos;
}

export async function savePromos(promos) {
  const val = JSON.stringify(promos);
  const ok = await redisCmd('set', 'promos:all', val);
  mem.promos = promos;
  return { ok: true, redis: ok !== null };
}

export async function incrementPromoUse(code) {
  if (!code) return 0;
  const key = 'promo:uses:' + String(code).toLowerCase();
  const n = await redisCmd('incr', key);
  if (n !== null) return n;
  mem.promoUses = mem.promoUses || {};
  mem.promoUses[key] = (mem.promoUses[key] || 0) + 1;
  return mem.promoUses[key];
}

export async function getPromoUseCounts() {
  const promos = await getPromos();
  const out = {};
  for (const p of Object.values(promos || {})) {
    const code = (p.code || '').toLowerCase();
    const raw = await redisCmd('get', 'promo:uses:' + code);
    out[code] = raw ? parseInt(raw, 10) || 0 : (mem.promoUses?.['promo:uses:' + code] || 0);
  }
  return out;
}

export async function saveTicket(ticket) {
  const entry = { ...ticket, id: ticket.id || 'TKT-' + Date.now().toString(36), at: new Date().toISOString() };
  const raw = JSON.stringify(entry);
  const ok = await redisCmd('lpush', 'tickets:all', raw);
  if (ok !== null) {
    await redisCmd('ltrim', 'tickets:all', 0, 199);
    return entry;
  }
  mem.tickets = mem.tickets || [];
  mem.tickets.unshift(entry);
  return entry;
}

export async function listTickets(limit = 80) {
  const rows = await redisCmd('lrange', 'tickets:all', 0, limit - 1);
  if (rows && Array.isArray(rows)) {
    return rows.map(r => { try { return JSON.parse(r); } catch { return null; } }).filter(Boolean);
  }
  return (mem.tickets || []).slice(0, limit);
}

export async function listUniqueDevices(limit = 5000) {
  const visitors = await listVisitors(5000);
  const bans = await listBans();
  const banSet = new Set(bans.map(b => b.ip));

  // online: beats within last 3 minutes
  const onlineCutoff = Date.now() - 3 * 60 * 1000;
  const onlineSet = new Set();
  try {
    const rows = await redisCmd('lrange', 'online:beats', 0, 400);
    if (rows && Array.isArray(rows)) {
      for (const raw of rows) {
        try {
          const e = JSON.parse(raw);
          if (e.at >= onlineCutoff) {
            if (e.ip) onlineSet.add(e.ip);
            if (e.fp) onlineSet.add(e.fp);
          }
        } catch { /* */ }
      }
    } else {
      for (const e of (mem.onlineBeats || [])) {
        if (e.at >= onlineCutoff) {
          if (e.ip) onlineSet.add(e.ip);
          if (e.fp) onlineSet.add(e.fp);
        }
      }
    }
  } catch { /* */ }

  const map = new Map();
  for (const v of visitors) {
    const ip = v.ip || 'unknown';
    const device = v.device || 'Unknown';
    const browser = (v.browser || 'Unknown').slice(0, 40);
    const key = ip + '|' + device + '|' + browser;
    const prev = map.get(key) || {
      ip,
      country: v.country || '',
      city: v.city || '',
      region: v.region || '',
      device,
      browser,
      fp: v.fp || '',
      visits: 0,
      firstAt: v.at,
      lastAt: v.at,
      urls: []
    };
    prev.visits += 1;
    if (v.at && (!prev.lastAt || v.at > prev.lastAt)) {
      prev.lastAt = v.at;
      prev.country = v.country || prev.country;
      if (v.city) prev.city = v.city;
      if (v.region) prev.region = v.region;
      if (v.fp) prev.fp = v.fp;
    }
    if (v.at && (!prev.firstAt || v.at < prev.firstAt)) prev.firstAt = v.at;
    if (v.url && prev.urls.length < 5 && !prev.urls.includes(v.url)) prev.urls.push(v.url);
    map.set(key, prev);
  }
  const devices = [...map.values()].sort((a, b) => (b.lastAt || '').localeCompare(a.lastAt || ''));
  return devices.slice(0, limit).map(d => {
    const isOnline = onlineSet.has(d.ip) || (d.fp && onlineSet.has(d.fp));
    return {
      ...d,
      online: isOnline,
      banned: banSet.has(d.ip),
      banReason: bans.find(b => b.ip === d.ip)?.reason || ''
    };
  });
}

export async function getIpMessage(ip) {
  if (!ip) return null;
  const raw = await redisCmd('get', `ip:msg:${ip}`);
  if (raw) {
    try { return JSON.parse(raw); } catch { /* */ }
  }
  return mem.ipMessages?.[ip] || null;
}

export async function setIpMessage(ip, data) {
  if (!ip) return;
  const payload = {
    enabled: !!data.enabled,
    ru: String(data.ru || '').slice(0, 400),
    en: String(data.en || '').slice(0, 400),
    at: new Date().toISOString()
  };
  await redisCmd('set', `ip:msg:${ip}`, JSON.stringify(payload));
  mem.ipMessages = mem.ipMessages || {};
  mem.ipMessages[ip] = payload;
}

export async function clearIpMessage(ip) {
  await redisCmd('del', `ip:msg:${ip}`);
  if (mem.ipMessages) delete mem.ipMessages[ip];
}

const DEFAULT_PRICES = {
  'UWU-001': 100,
  'UWU-002': 30,
  'UWU-003': 50,
  'UWU-004': 250,
  'UWU-BND01': 117
};

export async function getPrices() {
  const raw = await redisCmd('get', 'site:prices');
  if (raw) {
    try { return { ...DEFAULT_PRICES, ...JSON.parse(raw) }; } catch { /* */ }
  }
  return { ...DEFAULT_PRICES, ...(mem.prices || {}) };
}

export async function savePrices(prices) {
  const val = JSON.stringify(prices);
  await redisCmd('set', 'site:prices', val);
  mem.prices = prices;
}

export async function allocateExactTotal(baseUsd, orderId) {
  const base = Math.round(baseUsd * 100) / 100;
  const cents = Math.floor(Math.random() * 99) + 1;
  const exact = Math.round((base + cents / 100) * 100) / 100;
  const key = `paylock:${exact}`;
  const existing = await redisCmd('get', key);
  if (existing && existing !== orderId) {
    return allocateExactTotal(baseUsd, orderId);
  }
  await redisCmd('set', key, orderId || 'hold');
  await redisCmd('expire', key, 86400);
  if (orderId) {
    await redisCmd('set', `order:amount:${orderId}`, String(exact));
    await redisCmd('expire', `order:amount:${orderId}`, 86400);
  }
  return exact;
}

const ADMIN_LOCK_KEY = 'admin:lock';

export async function getAdminLock() {
  const raw = await redisCmd('get', ADMIN_LOCK_KEY);
  if (raw) {
    try { return JSON.parse(raw); } catch { /* */ }
  }
  return mem.adminLock || null;
}

export async function setAdminLock(data) {
  const val = JSON.stringify(data);
  await redisCmd('set', ADMIN_LOCK_KEY, val);
  await redisCmd('expire', ADMIN_LOCK_KEY, 28800);
  mem.adminLock = data;
}

export async function clearAdminLock() {
  await redisCmd('del', ADMIN_LOCK_KEY);
  mem.adminLock = null;
}

export async function refreshAdminLock(token) {
  const lock = await getAdminLock();
  if (!lock || lock.token !== token) return false;
  lock.lastAt = new Date().toISOString();
  await setAdminLock(lock);
  return true;
}

export async function saveAdminSession(token, data) {
  await redisCmd('set', `admin:ses:${token}`, JSON.stringify(data));
  await redisCmd('expire', `admin:ses:${token}`, 28800);
  mem.adminSessions[token] = data;
}

export async function getAdminSession(token) {
  const raw = await redisCmd('get', `admin:ses:${token}`);
  if (raw) {
    try { return JSON.parse(raw); } catch { /* */ }
  }
  return mem.adminSessions[token] || null;
}

export async function savePendingAdminLogin(id, data) {
  await redisCmd('set', `admin:pending:${id}`, JSON.stringify(data));
  await redisCmd('expire', `admin:pending:${id}`, 600);
  mem.pendingAdmin[id] = data;
}

export async function getPendingAdminLogin(id) {
  const raw = await redisCmd('get', `admin:pending:${id}`);
  if (raw) {
    try { return JSON.parse(raw); } catch { /* */ }
  }
  return mem.pendingAdmin[id] || null;
}

export async function deletePendingAdminLogin(id) {
  await redisCmd('del', `admin:pending:${id}`);
  delete mem.pendingAdmin[id];
}

export async function listPendingAwaitingBotPassword() {
  const list = [];
  const keys = await redisCmd('keys', 'admin:pending:*');
  if (keys && Array.isArray(keys)) {
    for (const key of keys) {
      const loginId = String(key).replace(/^admin:pending:/, '');
      const pending = await getPendingAdminLogin(loginId);
      if (pending?.status === 'await_bot_password') list.push({ loginId, pending });
    }
  } else {
    for (const [loginId, pending] of Object.entries(mem.pendingAdmin)) {
      if (pending?.status === 'await_bot_password') list.push({ loginId, pending });
    }
  }
  return list.sort((a, b) => (b.pending.when || '').localeCompare(a.pending.when || ''));
}

export async function getSiteBanner() {
  const raw = await redisCmd('get', 'site:banner');
  if (raw) {
    try { return { ...mem.siteBanner, ...JSON.parse(raw) }; } catch { /* */ }
  }
  return { ...mem.siteBanner };
}

export async function saveSiteBanner(banner) {
  const val = JSON.stringify(banner);
  await redisCmd('set', 'site:banner', val);
  mem.siteBanner = banner;
  return true;
}

export async function getSitePromoAd() {
  const raw = await redisCmd('get', 'site:promo-ad');
  if (raw) {
    try { return { ...mem.sitePromoAd, ...JSON.parse(raw) }; } catch { /* */ }
  }
  return { ...mem.sitePromoAd };
}

export async function saveSitePromoAd(ad) {
  const val = JSON.stringify(ad);
  await redisCmd('set', 'site:promo-ad', val);
  mem.sitePromoAd = ad;
  return true;
}

function mergeDisplayStats(raw) {
  const base = JSON.parse(JSON.stringify(DEFAULT_DISPLAY_STATS));
  if (!raw || typeof raw !== 'object') return base;
  if (raw.online) base.online = { ...base.online, ...raw.online };
  if (raw.products) {
    for (const id of PRODUCT_STAT_IDS) {
      if (raw.products[id]) base.products[id] = { ...base.products[id], ...raw.products[id] };
    }
  }
  return base;
}

export async function getSiteDisplayStats() {
  const raw = await redisCmd('get', 'site:display-stats');
  if (raw) {
    try {
      const parsed = mergeDisplayStats(JSON.parse(raw));
      mem.displayStats = parsed;
      return parsed;
    } catch { /* */ }
  }
  return mergeDisplayStats(mem.displayStats);
}

export async function saveSiteDisplayStats(stats) {
  const val = mergeDisplayStats(stats);
  await redisCmd('set', 'site:display-stats', JSON.stringify(val));
  mem.displayStats = val;
  return val;
}

export async function pingOnline(ip, fp) {
  const entry = { ip: ip || 'unknown', fp: fp || '', at: Date.now() };
  await redisCmd('lpush', 'online:beats', JSON.stringify(entry));
  await redisCmd('ltrim', 'online:beats', 0, 400);
  mem.onlineBeats.unshift(entry);
  if (mem.onlineBeats.length > 400) mem.onlineBeats.length = 400;
}

export async function getOnlineCount(windowMs = 180000) {
  const cfg = await getSiteDisplayStats();
  if (cfg.online?.enabled === false) return { count: 0, enabled: false };

  const fixed = cfg.online?.fixed;
  if (fixed !== '' && fixed != null && !Number.isNaN(parseInt(fixed, 10))) {
    return { count: Math.max(0, parseInt(fixed, 10)), enabled: true };
  }

  const cutoff = Date.now() - windowMs;
  const rows = await redisCmd('lrange', 'online:beats', 0, 400);
  const set = new Set();
  if (rows && Array.isArray(rows)) {
    for (const raw of rows) {
      try {
        const e = JSON.parse(raw);
        if (e.at >= cutoff) set.add(e.fp || e.ip || 'x');
      } catch { /* */ }
    }
  } else {
    for (const e of mem.onlineBeats) {
      if (e.at >= cutoff) set.add(e.fp || e.ip || 'x');
    }
  }
  const real = Math.max(1, set.size || 1);
  const boost = parseInt(cfg.online?.boost, 10) || 0;
  return { count: real + boost, enabled: true };
}

export async function incrementProductSales(order) {
  for (const item of order?.items || []) {
    const pid = item.productId;
    if (!pid || pid === 'DONATE') continue;
    await redisCmd('incr', `sales:${pid}`);
    mem.productSales[pid] = (mem.productSales[pid] || 0) + 1;
  }
}

export async function getProductStats() {
  const cfg = await getSiteDisplayStats();
  const out = {};
  for (const id of PRODUCT_STAT_IDS) {
    const salesRaw = await redisCmd('get', `sales:${id}`);
    const realSales = salesRaw ? parseInt(salesRaw, 10) || 0 : (mem.productSales[id] || 0);
    const realReviews = await countReviewsForProduct(id);
    const p = cfg.products?.[id] || {};

    let sales = realSales;
    let reviews = realReviews;
    const sf = p.salesFixed;
    const rf = p.reviewsFixed;
    if (sf !== '' && sf != null && !Number.isNaN(parseInt(sf, 10))) sales = parseInt(sf, 10);
    else sales = realSales + (parseInt(p.salesBoost, 10) || 0);
    if (rf !== '' && rf != null && !Number.isNaN(parseInt(rf, 10))) reviews = parseInt(rf, 10);
    else reviews = realReviews + (parseInt(p.reviewsBoost, 10) || 0);

    out[id] = {
      sales: p.showSales === false ? null : sales,
      reviews: p.showReviews === false ? null : reviews,
      showSales: p.showSales !== false,
      showReviews: p.showReviews !== false
    };
  }
  return out;
}

export async function listReviews(limit = 80) {
  const rows = await redisCmd('lrange', 'reviews:all', 0, limit - 1);
  if (rows && Array.isArray(rows)) {
    return rows.map(r => { try { return JSON.parse(r); } catch { return null; } }).filter(Boolean);
  }
  return (mem.reviews || []).slice(0, limit);
}

export async function countReviewsForProduct(productId) {
  const all = await listReviews(200);
  return all.filter(r => r.productId === productId).length;
}

export async function saveReview(review) {
  const entry = {
    id: review.id || 'rev-' + Date.now().toString(36),
    productId: String(review.productId || '').slice(0, 32),
    nick: String(review.nick || '').slice(0, 48),
    anonymous: !review.nick,
    stars: Math.min(5, Math.max(1, parseInt(review.stars, 10) || 5)),
    text: String(review.text || '').slice(0, 800),
    image: String(review.image || '').slice(0, 520000),
    at: review.at || new Date().toISOString(),
    source: review.source || 'user',
    orderId: review.orderId || ''
  };
  await redisCmd('lpush', 'reviews:all', JSON.stringify(entry));
  await redisCmd('ltrim', 'reviews:all', 0, 199);
  mem.reviews = mem.reviews || [];
  mem.reviews.unshift(entry);
  if (mem.reviews.length > 200) mem.reviews.length = 200;
  return entry;
}

export async function deleteReview(reviewId) {
  const all = await listReviews(200);
  const next = all.filter(r => r.id !== reviewId);
  await redisCmd('del', 'reviews:all');
  for (let i = next.length - 1; i >= 0; i--) {
    await redisCmd('lpush', 'reviews:all', JSON.stringify(next[i]));
  }
  mem.reviews = next;
  return true;
}

export async function updateTicket(ticketId, patch) {
  const rows = await redisCmd('lrange', 'tickets:all', 0, 199);
  if (!rows || !Array.isArray(rows)) {
    mem.tickets = (mem.tickets || []).map(t => t.id === ticketId ? { ...t, ...patch } : t);
    return mem.tickets.find(t => t.id === ticketId) || null;
  }
  const updated = [];
  let found = null;
  for (const raw of rows) {
    try {
      const t = JSON.parse(raw);
      if (t.id === ticketId) {
        found = { ...t, ...patch, updatedAt: new Date().toISOString() };
        updated.push(found);
      } else updated.push(t);
    } catch { /* */ }
  }
  if (!found) return null;
  await redisCmd('del', 'tickets:all');
  for (let i = updated.length - 1; i >= 0; i--) {
    await redisCmd('lpush', 'tickets:all', JSON.stringify(updated[i]));
  }
  mem.tickets = updated;
  return found;
}

export function isPromoAdActive(ad) {
  if (!ad?.enabled) return false;
  const now = Date.now();
  if (ad.startsAt) {
    const s = new Date(ad.startsAt).getTime();
    if (!Number.isNaN(s) && s > now) return false;
  }
  if (ad.expiresAt) {
    const e = new Date(ad.expiresAt).getTime();
    if (!Number.isNaN(e) && e < now) return false;
  }
  const hasText = !!(ad.ru || ad.en || ad.titleRu || ad.titleEn);
  const hasImage = !!(ad.image && String(ad.image).length > 20);
  return hasText || hasImage;
}

export { DEFAULT_PROMOS };
