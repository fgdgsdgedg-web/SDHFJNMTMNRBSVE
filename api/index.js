import admin from '../lib/handlers/admin.js';
import notify from '../lib/handlers/notify.js';
import telegram from '../lib/handlers/telegram.js';
import siteBanner from '../lib/handlers/site-banner.js';
import prices from '../lib/handlers/prices.js';
import orderStatus from '../lib/handlers/order-status.js';
import banCheck from '../lib/handlers/ban-check.js';
import allocateAmount from '../lib/handlers/allocate-amount.js';
import verifyTx from '../lib/handlers/verify-tx.js';
import status from '../lib/handlers/status.js';
import retryNotify from '../lib/handlers/retry-notify.js';
import reviews from '../lib/handlers/reviews.js';

const ROUTES = [
  ['/api/cron/retry-notify', retryNotify],
  ['/api/admin', admin],
  ['/api/notify', notify],
  ['/api/telegram', telegram],
  ['/api/site-banner', siteBanner],
  ['/api/prices', prices],
  ['/api/order-status', orderStatus],
  ['/api/ban-check', banCheck],
  ['/api/allocate-amount', allocateAmount],
  ['/api/verify-tx', verifyTx],
  ['/api/status', status],
  ['/api/reviews', reviews]
];

function resolvePath(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
  const raw = req.url || '/';
  try {
    return new URL(raw, `https://${host}`).pathname;
  } catch {
    return raw.split('?')[0] || '/';
  }
}

export default async function handler(req, res) {
  const path = resolvePath(req);
  for (const [prefix, fn] of ROUTES) {
    if (path === prefix || path.startsWith(prefix + '/')) {
      return fn(req, res);
    }
  }
  return res.status(404).json({ error: 'not_found' });
}
