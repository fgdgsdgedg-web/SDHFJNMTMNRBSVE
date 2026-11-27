import { handleTelegramUpdate, cfg } from '../../api/_lib/telegram.js';
import { cors, preflight } from '../../api/_lib/cors.js';

async function runSetupWebhook() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET || '';
  if (!token) return { ok: false, error: 'no TELEGRAM_BOT_TOKEN' };

  const base = 'https://uwu-rat.vercel.app/api/telegram';
  const webhookUrl = secret
    ? `${base}?secret=${encodeURIComponent(secret)}`
    : base;

  const params = new URLSearchParams({ url: webhookUrl });
  if (secret) params.set('secret_token', secret);
  params.set('allowed_updates', JSON.stringify(['message', 'callback_query']));

  const setRes = await fetch(`https://api.telegram.org/bot${token}/setWebhook?${params}`);
  const setData = await setRes.json();
  const infoRes = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
  const infoData = await infoRes.json();

  return {
    ok: !!setData.ok,
    setWebhook: setData,
    webhookInfo: infoData.result || null,
    note: 'Кнопки Разрешить/Запретить работают после ok:true'
  };
}

function parseBody(req) {
  if (!req.body) return null;
  if (typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return null; }
  }
  return null;
}

export default async function handler(req, res) {
  cors(res);
  if (preflight(req, res)) return;

  if (req.method === 'GET') {
    const action = req.query?.action || '';
    if (action === 'setup-webhook') {
      const key = req.query?.key || req.headers['x-setup-key'] || '';
      const notifySecret = process.env.UWU_NOTIFY_SECRET || '';
      const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET || '';
      const okKey =
        (notifySecret && key === notifySecret) ||
        (webhookSecret && key === webhookSecret);
      if (!okKey) {
        return res.status(403).json({
          error: 'forbidden',
          hint: 'key должен совпадать с UWU_NOTIFY_SECRET или TELEGRAM_WEBHOOK_SECRET из Vercel',
          setup_url_notify: notifySecret
            ? `https://uwu-rat.vercel.app/api/telegram?action=setup-webhook&key=${encodeURIComponent(notifySecret)}`
            : null,
          setup_url_webhook: webhookSecret
            ? `https://uwu-rat.vercel.app/api/telegram?action=setup-webhook&key=${encodeURIComponent(webhookSecret)}`
            : null
        });
      }
      const result = await runSetupWebhook();
      return res.status(result.ok ? 200 : 500).json(result);
    }

    const secret = process.env.TELEGRAM_WEBHOOK_SECRET || '';
    const base = 'https://uwu-rat.vercel.app/api/telegram';
    const webhookUrl = secret
      ? `${base}?secret=${encodeURIComponent(secret)}`
      : base;
    const setupKey = process.env.UWU_NOTIFY_SECRET || '<UWU_NOTIFY_SECRET>';
    return res.status(200).json({
      ok: true,
      bot: !!cfg()?.token,
      setup_webhook_url: `https://uwu-rat.vercel.app/api/telegram?action=setup-webhook&key=${encodeURIComponent(setupKey)}`,
      set_webhook_url: `https://api.telegram.org/bot<TOKEN>/setWebhook?url=${encodeURIComponent(webhookUrl)}${secret ? `&secret_token=${encodeURIComponent(secret)}` : ''}`,
      note: 'Кнопки: открой setup_webhook_url в браузере (после деплоя).'
    });
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const got =
    req.headers['x-telegram-bot-api-secret-token'] ||
    req.query?.secret ||
    '';
  if (secret && got !== secret) {
    return res.status(403).json({ error: 'forbidden', hint: 'Пересоздай webhook с secret_token' });
  }

  const update = parseBody(req);
  if (!update) return res.status(400).json({ error: 'body' });

  try {
    const result = await handleTelegramUpdate(update);
    return res.status(200).json(result || { ok: true });
  } catch (e) {
    console.error('telegram webhook', e);
    return res.status(200).json({ ok: false, error: String(e.message) });
  }
}
