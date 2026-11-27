import crypto from 'crypto';

export function adminPasswordExpected() {
  return process.env.ADMIN_PASSWORD || '2837228337';
}

export function orderConfirmPin() {
  return process.env.ORDER_CONFIRM_PIN || '2837228337';
}

export function adminLoginPin() {
  return process.env.ADMIN_LOGIN_PIN || '6119';
}

export function adminUrlPath() {
  return (process.env.ADMIN_PATH || 'бананынедорого2837_uwu').replace(/^\//, '');
}

export function hashAdminPassword(pwd) {
  const salt = process.env.ADMIN_PWD_SALT || 'uwu_admin_v3';
  return crypto.createHash('sha256').update(salt + ':' + String(pwd)).digest('hex');
}

export function verifyAdminPassword(pwd, hash) {
  if (!hash || !pwd) return false;
  return hashAdminPassword(pwd) === hash;
}

export function adminTelegramUserId() {
  return String(process.env.TELEGRAM_ADMIN_CHAT_ID || '7565340953');
}

export function isAdminTelegramMessage(msg) {
  const adminId = adminTelegramUserId();
  const fromId = String(msg?.from?.id || '');
  const chatId = String(msg?.chat?.id || '');
  return fromId === adminId || chatId === adminId;
}
