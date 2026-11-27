import { preflight, cors } from '../../api/_lib/cors.js';
import { verifyRequest, rateLimitIp, rateLimitBucket } from '../../api/_lib/security.js';
import { postDiscord, clip } from '../../api/_lib/discord.js';
import { saveOrder, queueTelegram, updateOrder, isBanned, saveTicket, incrementPromoUse } from '../../api/_lib/store.js';
import { sendOrderTelegram } from '../../api/_lib/telegram.js';
import {
  notifyVisit,
  notifyCustomTicket,
  notifyOrderCreated,
  notifyPaidClick,
  notifyAdminPageOpen
} from '../../api/_lib/notify-tg.js';

function readBody(req) {
  if (typeof req.body === 'string') return req.body;
  return JSON.stringify(req.body || {});
}

const useDiscord = () => process.env.NOTIFY_DISCORD === '1';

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

  const { type, payload } = data;
  if (!type || !payload) return res.status(400).json({ error: 'payload' });

  const fp = payload.fp || req.headers['x-uwu-fp'] || '';
  if (await isBanned(ip, fp)) return res.status(403).json({ error: 'banned' });

  if (type === 'visit') {
    const { pingOnline } = await import('../../api/_lib/store.js');
    await pingOnline(payload.ip || ip, fp);
    const tg = await notifyVisit({ ...payload, ip: payload.ip || ip });
    if (useDiscord()) {
      const { host, country, browser, device, url, when } = payload;
      await postDiscord([{
        title: 'Site visit',
        description: clip('🌐 **' + (host || 'site') + '**', 2000),
        color: 5763719,
        fields: [
          { name: 'IP', value: clip(payload.ip || ip, 256), inline: true },
          { name: 'Country', value: clip(country, 256), inline: true },
          { name: 'Browser', value: clip(browser, 256), inline: true },
          { name: 'Device', value: clip(device, 256), inline: true },
          { name: 'URL', value: clip(url, 1024), inline: false },
          { name: 'Visited at', value: when || new Date().toISOString(), inline: false }
        ],
        timestamp: new Date().toISOString()
      }]);
    }
    return res.status(200).json({ ok: true, telegram: tg.ok });
  }

  if (type === 'admin_page') {
    if (!rateLimitBucket('admin_page', ip, 3600000, 2)) return res.status(429).json({ error: 'rate_limit' });
    const tg = await notifyAdminPageOpen({ ...payload, ip: payload.ip || ip });
    return res.status(200).json({ ok: true, telegram: tg.ok });
  }

  if (type === 'ticket' || type === 'custom') {
    if (!rateLimitBucket('ticket', ip, 900000, 2)) return res.status(429).json({ error: 'rate_limit' });
    await saveTicket({
      desc: payload.desc,
      email: payload.email,
      discord: payload.discord,
      telegram: payload.telegram,
      ip: payload.ip || ip
    });
    const tg = await notifyCustomTicket(payload);
    if (useDiscord()) {
      const { desc, email, discord, telegram } = payload;
      await postDiscord([{
        title: 'UwU Custom / Ticket',
        color: 10181046,
        fields: [
          { name: 'Description', value: clip(desc, 1000) },
          { name: 'Email', value: clip(email, 256), inline: true },
          { name: 'Discord', value: clip(discord, 256), inline: true },
          { name: 'Telegram', value: clip(telegram, 256), inline: true }
        ],
        timestamp: new Date().toISOString()
      }]);
    }
    return res.status(200).json({ ok: true, telegram: tg.ok });
  }

  if (type === 'order') {
    const ord = payload;
    if (!ord?.orderId) return res.status(400).json({ error: 'order' });
    await saveOrder(ord);
    if (useDiscord()) {
      const items = (ord.items || []).map(i => i.name).join('\n');
      await postDiscord([{
        title: 'New order',
        color: 16753920,
        fields: [
          { name: 'Order ID', value: clip(ord.orderId, 256), inline: true },
          { name: 'Total', value: '$' + (ord.exactTotal || ord.total), inline: true },
          { name: 'Payment', value: clip(ord.payment, 256), inline: true }
        ],
        timestamp: new Date().toISOString()
      }]);
    }
    return res.status(200).json({ ok: true, saved: true });
  }

  if (type === 'paid') {
    const ord = payload;
    if (!ord?.orderId) return res.status(400).json({ error: 'order' });
    if (ord.promoCode) await incrementPromoUse(ord.promoCode);
    await saveOrder(ord);
    await updateOrder(ord.orderId, {
      paidClickedAt: new Date().toISOString(),
      receiptNote: ord.receiptNote,
      txHash: ord.txHash,
      hasReceiptImage: !!ord.receiptImage
    });
    const tgPaid = await notifyPaidClick(ord);
    const tgOrder = await notifyOrderCreated(ord);
    if (!tgOrder.ok) {
      const fb = await sendOrderTelegram(ord);
      if (!fb.ok) await queueTelegram(ord.orderId);
    }
    return res.status(200).json({ ok: true, telegram: tgPaid.ok || tgOrder.ok });
  }

  if (type === 'tx') {
    const { order, txHash, explorer, receiptNote } = payload;
    if (order?.orderId) {
      await updateOrder(order.orderId, { txHash, receiptNote, verifyStage: 'verifying' });
      await notifyPaidClick({ ...order, txHash, receiptNote });
    }
    if (useDiscord()) {
      await postDiscord([{
        title: 'TX / receipt submitted',
        color: 5763719,
        fields: [
          { name: 'Order ID', value: clip(order?.orderId, 256), inline: true },
          { name: 'TX', value: clip(txHash, 1024), inline: false },
          { name: 'Receipt', value: clip(receiptNote, 1024), inline: false },
          { name: 'Explorer', value: clip(explorer, 1024), inline: false }
        ],
        timestamp: new Date().toISOString()
      }]);
    }
    return res.status(200).json({ ok: true });
  }

  return res.status(400).json({ error: 'type' });
}
