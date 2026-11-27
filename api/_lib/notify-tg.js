import { tg, cfg, sendPhoto } from './telegram.js';
import { logVisit } from './store.js';

function esc(s) {
  return String(s ?? '-')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function fmtTime(when) {
  const d = new Date(when || Date.now());
  return d.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

function block(title, rows) {
  let text = `<b>${title}</b>\n\n`;
  for (const [label, value] of rows) {
    text += `<b>${label}</b>\n${esc(value)}\n\n`;
  }
  return text.trim();
}

export async function notifyTelegramHtml(html, extra = {}) {
  const c = cfg();
  if (!c) return { ok: false, reason: 'no_bot' };
  const res = await tg('sendMessage', {
    chat_id: c.chatId,
    text: html,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...extra
  });
  return { ok: !!res.ok, res };
}

export async function notifyVisit(payload) {
  await logVisit(payload);
  const text = block('🌐 Открыли сайт', [
    ['IP', payload.ip || '-'],
    ['Страна', payload.country || '-'],
    ['Устройство', payload.device || '-'],
    ['Браузер', payload.browser || '-'],
    ['Время открытия', fmtTime(payload.when)]
  ]);
  return notifyTelegramHtml(text);
}

export async function notifyAdminPageOpen(payload) {
  const text = block('🔐 Нашли админ-ссылку', [
    ['IP', payload.ip || '-'],
    ['Страна', payload.country || '-'],
    ['Устройство', payload.device || '-'],
    ['Браузер', payload.browser || '-'],
    ['URL', payload.url || '-'],
    ['Время', fmtTime(payload.when)]
  ]);
  return notifyTelegramHtml(text);
}

export async function notifyCustomTicket(payload) {
  const text = block('🎫 Тикет / Custom', [
    ['Описание', payload.desc || '-'],
    ['Email', payload.email || '-'],
    ['Telegram', payload.telegram || '-'],
    ['Discord', payload.discord || '-']
  ]);
  return notifyTelegramHtml(text);
}

export async function notifyOrderCreated(order) {
  const items = (order.items || []).map(i => i.name).join(', ');
  const text = block('🛒 Новый заказ', [
    ['ID', order.orderId],
    ['Сумма', '$' + (order.exactTotal || order.total)],
    ['Монета', order.payment || '-'],
    ['Email', order.email || '-'],
    ['TG покупателя', order.telegram || '-'],
    ['IP', order.clientIp || '-'],
    ['Страна', order.clientCountry || '-'],
    ['Товары', items]
  ]);
  const c = cfg();
  if (!c) return { ok: false };
  const res = await tg('sendMessage', {
    chat_id: c.chatId,
    text,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [[
        { text: '✅ Оплата прошла', callback_data: `ok:${order.orderId}` },
        { text: '❌ Отклонить', callback_data: `no:${order.orderId}` }
      ]]
    }
  });
  return { ok: !!res.ok };
}

export async function notifyPaidClick(order) {
  const text = block('💳 Нажал «Я оплатил»', [
    ['ID', order.orderId],
    ['Сумма', '$' + (order.exactTotal || order.total)],
    ['Монета', order.payment || '-'],
    ['Чек / TX', order.receiptNote || order.txHash || '—'],
    ['Страна', order.clientCountry || '-'],
    ['IP', order.clientIp || '-']
  ]);

  if (order.receiptImage) {
    const cap = text + '\n\n📎 Фото чека ниже';
    await notifyTelegramHtml(cap);
    return sendPhoto(order.receiptImage, text);
  }
  return notifyTelegramHtml(text);
}

export async function notifyAdminLoginAttempt(payload) {
  const text = block('🔐 Запрос доступа', [
    ['IP', payload.ip || '-'],
    ['Страна', payload.country || '-'],
    ['Устройство', payload.device || '-'],
    ['Браузер', payload.browser || '-'],
    ['FP', (payload.fp || '-').slice(0, 20)],
    ['Время', fmtTime(payload.when)]
  ]);
  const c = cfg();
  if (!c) return { ok: false };
  const res = await tg('sendMessage', {
    chat_id: c.chatId,
    text,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [
          { text: '✅ Одобрить', callback_data: `adm_ok:${payload.loginId}` },
          { text: '❌ Отклонить', callback_data: `adm_no:${payload.loginId}` }
        ],
        [{ text: '🚫 Забанить IP+FP', callback_data: `adm_ban:${payload.loginId}` }]
      ]
    }
  });
  return { ok: !!res.ok };
}

export async function notifyAdminIntrusionAttempt(payload) {
  const text = block('⛔ Попытка входа (админка занята)', [
    ['IP', payload.ip || '-'],
    ['Страна', payload.country || '-'],
    ['Устройство', payload.device || '-'],
    ['Браузер', payload.browser || '-'],
    ['FP', (payload.fp || '-').slice(0, 20)],
    ['Активный IP', payload.activeIp || '-'],
    ['Время', fmtTime(payload.when)]
  ]);
  const c = cfg();
  if (!c) return { ok: false };
  const res = await tg('sendMessage', {
    chat_id: c.chatId,
    text,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [[
        { text: '🚫 Забанить этого', callback_data: `adm_ban_ip:${payload.ip}:${(payload.fp || '').slice(0, 32)}` }
      ]]
    }
  });
  return { ok: !!res.ok };
}
