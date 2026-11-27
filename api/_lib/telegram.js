import {
  getOrder,
  updateOrder,
  queueTelegram,
  markTelegramSent,
  listPendingTelegram,
  getPendingAdminLogin,
  saveAdminSession,
  savePendingAdminLogin,
  getAdminLock,
  setAdminLock,
  setBan,
  setTgPinPending,
  getTgPinPending,
  clearTgPinPending
} from './store.js';
import crypto from 'crypto';
import { isAdminTelegramMessage, adminTelegramUserId, orderConfirmPin, adminLoginPin } from './admin-auth.js';

function cfg() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  return token && chatId ? { token, chatId } : null;
}

async function tg(method, body) {
  const c = cfg();
  if (!c) return { ok: false, reason: 'no_bot' };
  const r = await fetch(`https://api.telegram.org/bot${c.token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return r.json();
}

function isAdminCallback(callbackQuery) {
  const fromId = String(callbackQuery.from?.id || '');
  const chatId = String(callbackQuery.message?.chat?.id || '');
  const adminId = adminTelegramUserId();
  return fromId === adminId || chatId === adminId;
}

export async function sendPhoto(base64Data, caption) {
  const c = cfg();
  if (!c || !base64Data) return { ok: false };
  const raw = String(base64Data).replace(/^data:image\/[a-z]+;base64,/i, '');
  const buf = Buffer.from(raw, 'base64');
  const form = new FormData();
  form.append('chat_id', c.chatId);
  form.append('caption', (caption || '').slice(0, 1024));
  form.append('parse_mode', 'HTML');
  form.append('photo', new Blob([buf], { type: 'image/jpeg' }), 'receipt.jpg');
  const r = await fetch(`https://api.telegram.org/bot${c.token}/sendPhoto`, {
    method: 'POST',
    body: form
  });
  const j = await r.json();
  return { ok: !!j.ok, res: j };
}

export async function sendOrderTelegram(order) {
  const c = cfg();
  if (!c) {
    await queueTelegram(order.orderId);
    return { ok: false, queued: true };
  }
  const text =
    `<b>🛒 Новый заказ</b>\n\n` +
    `<b>ID</b>\n${order.orderId}\n\n` +
    `<b>Сумма</b>\n$${order.exactTotal || order.total}`;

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
  if (res.ok) {
    await markTelegramSent(order.orderId);
    return { ok: true, messageId: res.result?.message_id };
  }
  await queueTelegram(order.orderId);
  return { ok: false, queued: true };
}

export async function syncPendingOrders() {
  const ids = await listPendingTelegram();
  let sent = 0;
  for (const id of ids) {
    const o = await getOrder(id);
    if (o && o.status === 'pending') {
      const r = await sendOrderTelegram(o);
      if (r.ok) sent += 1;
    }
  }
  return sent;
}

async function finalizeAdminLogin(loginId, chatId) {
  const pending = await getPendingAdminLogin(loginId);
  if (!pending || pending.status !== 'awaiting_pin') return false;
  const lock = await getAdminLock();
  if (lock?.token && lock.ip && lock.ip !== pending.ip) return false;
  const token = crypto.randomBytes(24).toString('hex');
  await saveAdminSession(token, { ip: pending.ip, fp: pending.fp, at: new Date().toISOString() });
  await setAdminLock({
    token,
    ip: pending.ip,
    fp: pending.fp,
    device: pending.device,
    browser: pending.browser,
    at: new Date().toISOString(),
    lastAt: new Date().toISOString()
  });
  pending.status = 'approved';
  pending.token = token;
  await savePendingAdminLogin(loginId, pending);
  await clearTgPinPending(chatId);
  await tg('sendMessage', { chat_id: chatId, text: '✅ Доступ открыт' });
  return true;
}

async function finalizeOrderConfirm(orderId, chatId, message) {
  const order = await getOrder(orderId);
  if (!order || order.status !== 'pending') return false;
  await updateOrder(orderId, {
    status: 'confirmed',
    confirmedAt: new Date().toISOString(),
    confirmedBy: 'telegram',
    adminMessage: message || 'Оплата подтверждена.'
  });
  await clearTgPinPending(chatId);
  await tg('sendMessage', { chat_id: chatId, text: `✅ Заказ ${orderId} подтверждён` });
  return true;
}

export async function requestOrderConfirmPin(orderId, adminMessage) {
  const c = cfg();
  if (!c) return { ok: false };
  const msg = String(adminMessage || 'Оплата подтверждена.').slice(0, 500);
  await setTgPinPending(c.chatId, { type: 'order_ok', orderId, message: msg });
  await tg('sendMessage', {
    chat_id: c.chatId,
    text: `Заказ <b>${orderId}</b>\nНажми «Оплата прошла» или введи код: <b>${orderConfirmPin()}</b>`,
    parse_mode: 'HTML'
  });
  return { ok: true };
}

export async function handleCallback(callbackQuery) {
  if (!isAdminCallback(callbackQuery)) {
    await tg('answerCallbackQuery', {
      callback_query_id: callbackQuery.id,
      text: 'Только владелец бота',
      show_alert: true
    });
    return { ok: false };
  }

  const data = callbackQuery.data || '';
  const cqId = callbackQuery.id;
  const chatId = String(callbackQuery.message?.chat?.id || adminTelegramUserId());
  const colon = data.indexOf(':');
  if (colon < 0) return { ok: false };
  const action = data.slice(0, colon);
  const id = data.slice(colon + 1);

  if (action === 'adm_ban_ip') {
    const parts = id.split(':');
    const ip = parts[0] || '';
    const fp = parts[1] || '';
    if (ip) await setBan(ip, 'TG ban intrusion', { fp, device: 'TG', browser: 'TG' });
    await tg('answerCallbackQuery', { callback_query_id: cqId, text: '🚫 Забанено' });
    return { ok: true };
  }

  if (action === 'adm_ok' || action === 'adm_no' || action === 'adm_ban') {
    const loginId = id;
    const pending = await getPendingAdminLogin(loginId);
    if (!pending) {
      await tg('answerCallbackQuery', {
        callback_query_id: cqId,
        text: 'Сессия истекла',
        show_alert: true
      });
      return { ok: false };
    }
    if (action === 'adm_ban') {
      await setBan(pending.ip, 'TG ban login', {
        fp: pending.fp,
        device: pending.device,
        browser: pending.browser
      });
      pending.status = 'denied';
      await savePendingAdminLogin(loginId, pending);
      await tg('answerCallbackQuery', { callback_query_id: cqId, text: '🚫 IP+FP забанены' });
    } else if (action === 'adm_ok') {
      const lock = await getAdminLock();
      if (lock?.token && lock.ip && lock.ip !== pending.ip) {
        await tg('answerCallbackQuery', {
          callback_query_id: cqId,
          text: 'Сессия уже активна с другого IP',
          show_alert: true
        });
        return { ok: false };
      }
      pending.status = 'awaiting_pin';
      await savePendingAdminLogin(loginId, pending);
      await setTgPinPending(chatId, { type: 'admin_login', loginId });
      await tg('answerCallbackQuery', { callback_query_id: cqId, text: 'Введи код доступа' });
      await tg('sendMessage', {
        chat_id: chatId,
        text: `Введите код: <b>${adminLoginPin()}</b>`,
        parse_mode: 'HTML'
      });
    } else {
      pending.status = 'denied';
      await savePendingAdminLogin(loginId, pending);
      await tg('answerCallbackQuery', { callback_query_id: cqId, text: '❌ Отклонено' });
    }
    if (callbackQuery.message) {
      await tg('editMessageReplyMarkup', {
        chat_id: callbackQuery.message.chat.id,
        message_id: callbackQuery.message.message_id,
        reply_markup: { inline_keyboard: [] }
      });
    }
    return { ok: true };
  }

  const order = await getOrder(id);
  if (!order) {
    await tg('answerCallbackQuery', { callback_query_id: cqId, text: 'Заказ не найден', show_alert: true });
    return { ok: false };
  }
  if (order.status !== 'pending') {
    await tg('answerCallbackQuery', { callback_query_id: cqId, text: 'Уже обработан: ' + order.status, show_alert: true });
    return { ok: false };
  }
  if (action === 'ok') {
    await setTgPinPending(chatId, {
      type: 'order_ok',
      orderId: id,
      message: order.pendingAdminMessage || order.adminMessage || 'Оплата подтверждена.'
    });
    await tg('answerCallbackQuery', { callback_query_id: cqId, text: 'Введи код подтверждения' });
    await tg('sendMessage', {
      chat_id: chatId,
      text: `Заказ <b>${id}</b>\nВведите код: <b>${orderConfirmPin()}</b>`,
      parse_mode: 'HTML'
    });
  } else if (action === 'no') {
    await updateOrder(id, {
      status: 'rejected',
      rejectedAt: new Date().toISOString(),
      rejectedBy: 'telegram',
      adminMessage: 'Оплата не найдена. Напиши в поддержку с Order ID.'
    });
    await tg('answerCallbackQuery', { callback_query_id: cqId, text: '❌ Отклонено' });
  }
  if (callbackQuery.message) {
    await tg('editMessageReplyMarkup', {
      chat_id: callbackQuery.message.chat.id,
      message_id: callbackQuery.message.message_id,
      reply_markup: { inline_keyboard: [] }
    });
  }
  return { ok: true };
}

export async function handleTelegramUpdate(update) {
  if (update.callback_query) return handleCallback(update.callback_query);
  const msg = update.message;
  if (!msg?.text) return { ok: true };
  const text = msg.text.trim();
  const chatId = String(msg.chat?.id || '');

  if (isAdminTelegramMessage(msg)) {
    const pending = await getTgPinPending(chatId);
    if (pending?.type === 'admin_login' && text === adminLoginPin()) {
      const ok = await finalizeAdminLogin(pending.loginId, chatId);
      await tg('sendMessage', {
        chat_id: chatId,
        text: ok ? '✅ Доступ открыт' : '❌ Не удалось — сессия истекла'
      });
      return { ok: true };
    }
    if (pending?.type === 'order_ok' && text === orderConfirmPin()) {
      const ok = await finalizeOrderConfirm(pending.orderId, chatId, pending.message);
      await tg('sendMessage', {
        chat_id: chatId,
        text: ok ? `✅ Заказ ${pending.orderId} подтверждён` : '❌ Заказ уже обработан или не найден'
      });
      return { ok: true };
    }
  }

  if (text === '/sync' || text === '/start') {
    if (!isAdminTelegramMessage(msg)) return { ok: true, ignored: 'not_admin' };
    const sent = await syncPendingOrders();
    await tg('sendMessage', {
      chat_id: msg.chat.id,
      text: `Синхронизация: отправлено ${sent} уведомлений.`
    });
    return { ok: true, synced: sent };
  }

  return { ok: true };
}

export { tg, cfg };
