/* UwU — API client, i18n */
(function (global) {
  function buildNotifySecret() {
    const hex = (s) => s.match(/.{1,2}/g).map(b => String.fromCharCode(parseInt(b, 16))).join('');
    const _d1 = hex('cafe');
    const _d2 = atob('d3Jvbmc=');
    const segA = [0x55, 0x77, 0x55, 0x5f, 0x53, 0x33, 0x63].map(n => String.fromCharCode(n));
    const segB = [0x5f, 0x52, 0x37, 0x6e, 0x59, 0x34, 0x6b, 0x50, 0x39, 0x6d, 0x57, 0x32, 0x78, 0x51, 0x36, 0x76, 0x4c, 0x30, 0x68, 0x44, 0x35, 0x6a, 0x46, 0x38].map(n => String.fromCharCode(n));
    void _d1; void _d2;
    return segA.join('') + segB.join('');
  }

  async function hmacSign(bodyStr, ts, nonce) {
    const secret = buildNotifySecret();
    const payload = ts + '.' + nonce + '.' + bodyStr;
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
    return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  async function apiNotify(type, payload) {
    const body = JSON.stringify({ type, payload, v: 3 });
    const ts = String(Date.now());
    const nonce = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const sig = await hmacSign(body, ts, nonce);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 28000);
    try {
      const fp = global.UwuFp?.get?.() || '';
      const hdrs = { 'Content-Type': 'application/json', 'X-Uwu-Sig': sig, 'X-Uwu-Ts': ts, 'X-Uwu-Nonce': nonce };
      if (fp) hdrs['X-Uwu-Fp'] = fp;
      const bodyObj = JSON.parse(body);
      if (bodyObj.payload && fp) bodyObj.payload.fp = fp;
      const bodyOut = JSON.stringify(bodyObj);
      const sig2 = await hmacSign(bodyOut, ts, nonce);
      hdrs['X-Uwu-Sig'] = sig2;
      const r = await fetch('/api/notify', {
        method: 'POST',
        headers: hdrs,
        body: bodyOut,
        signal: ctrl.signal
      });
      return r.ok;
    } catch { return false; }
    finally { clearTimeout(timer); }
  }

  async function apiAllocateAmount(baseTotal, orderId) {
    const body = JSON.stringify({ baseTotal, orderId });
    const ts = String(Date.now());
    const nonce = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const sig = await hmacSign(body, ts, nonce);
    try {
      const r = await fetch('/api/allocate-amount', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Uwu-Sig': sig, 'X-Uwu-Ts': ts, 'X-Uwu-Nonce': nonce },
        body
      });
      if (!r.ok) return null;
      return r.json();
    } catch { return null; }
  }

  async function apiVerifyTx(payment, txHash, expectedUsd) {
    const body = JSON.stringify({ payment, txHash, expectedUsd });
    const ts = String(Date.now());
    const nonce = Math.random().toString(36).slice(2);
    const sig = await hmacSign(body, ts, nonce);
    const r = await fetch('/api/verify-tx', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Uwu-Sig': sig, 'X-Uwu-Ts': ts, 'X-Uwu-Nonce': nonce },
      body
    });
    return r.json();
  }

  const I18N = {
    en: {
      nav_home: 'Home', nav_sub: 'Buy', nav_donate: 'Donations', nav_orders: 'Orders', nav_faq: 'FAQ', nav_contact: 'Contact', nav_terms: 'Terms', nav_cart: 'Cart',
      hero_tag: 'Exclusive Ring-0 stack', hero_sub: 'Stability, profit, and a full Ring-0 stack · TCP + HTTP C2 · HVNC · custom RootKit · Reset Survival',
      how_title: 'How to buy', how_sub: 'Four steps — crypto only, lifetime license after verification.',
      how_1t: 'Pick a product', how_1d: 'Subscription tab → add Rat, bundle, or tools to cart.',
      how_2t: 'Checkout & promo', how_2d: 'Enter email + Telegram, apply a promo code if you have one.',
      how_3t: 'Pay in crypto', how_3d: 'BTC, USDT (TRC20), TON, or SOL — send the exact total.',
      how_4t: 'Confirm', how_4d: 'Tap I Paid, paste TX hash — we verify BTC/USDT automatically.',
      changelog_title: 'UwU RAT — Changelog',
      compare_title: 'UwU vs typical panel', compare_uwu: 'UwU Exclusive', compare_typical: 'Typical panel',
      cmp_feat: 'Feature', cmp_rk: 'Ring-0 RootKit', cmp_rs: 'Reset Survival', cmp_c2: 'TCP + HTTP C2',
      cmp_hv: 'HVNC + stealer', cmp_bd: 'Builder + loader', cmp_al: 'Connect intel card',
      cmp_yes_b: '✓ Built-in', cmp_yes: '✓', cmp_dual: '✓ Dual', cmp_int: '✓ Integrated', cmp_full: '✓ Full tabs', cmp_dtg: '✓ Discord/TG',
      cmp_rare: 'Rare / plugin', cmp_unc: 'Uncommon', cmp_tcp: 'Often TCP only', cmp_var: 'Varies', cmp_bas: 'Basic stub', cmp_min: 'Minimal log',
      conn_title: 'Connection alerts',
      conn_lead: 'When a new machine connects, you get a full intel card on Discord or Telegram: IP, country, user, HWID, OS, admin rights, antivirus, camera, active window, install path, and your Pastebin config link.',
      video_title: 'Live panel walkthrough',
      video_lead: 'HVNC, file manager, process control, builder tabs, and mass actions — same UI you see in the gallery.',
      rat_title: 'UwU Rat — what you actually get',
      rat_p1: 'Not a stripped panel. UwU Rat is a full Ring-0 remote stack: polymorphic builder, custom RootKit, Reset Survival, dual transport TCP + HTTP C2, and a client grid built for scale.',
      rat_p2: 'Control & streaming — Live client list with groups, HWID, OS, AV, and admin flags. Right-click for HVNC, file manager, registry, process manager, execute file, and mass commands.',
      rat_p3: 'Ring-0 persistence — Custom RootKit in the builder survives reboots and cleanup. Reset Survival brings clients back after drops.',
      rat_link: 'View UwU Rat in Subscription →',
      reviews_title: 'Payment proofs & reviews', reviews_lead: 'Real payments and feedback. More reviews in Telegram (RU).',
      status_link: 'Service status',
      sub_label: 'Buy · Lifetime access', sub_title: 'Unlock the Arsenal', sub_sub: 'One-time payment · lifetime access · instant delivery after verification.',
      donate_label: 'Support', donate_title: 'Donations', donate_sub: 'Any amount in crypto. Thank you for supporting the project.',
      orders_label: 'Payments', orders_title: 'Pending & Orders', orders_sub: 'Track payments, cancel pending orders, or request a refund within 14 days.',
      faq_label: 'Support', faq_title: 'FAQ', faq_sub: 'Products, payments, delivery, refunds, and support.',
      contact_title: 'Contact', terms_label: 'Legal', terms_title: 'Terms of Service',
      rev_0: 'Buyer review', rev_1: 'Panel + payment', rev_2: 'USDT · $35', rev_3: 'Channel review', rev_4: 'LZT · $50', rev_5: 'USDT · $90', rev_6: 'USDT · $150', rev_7: 'Feedback',
      sc_rat: 'UwU Rat', sc_rat_d: 'Full Ring-0 RAT — HVNC, stealer, dual C2, RootKit.',
      sc_cry: 'UwU Cryptor', sc_cry_d: 'FUD crypter — polymorphic stub, anti-VM.',
      sc_drop: 'UwU Dropper', sc_drop_d: 'Silent staged deploy & persistence.',
      sc_bot: 'UwU BotNet', sc_bot_d: 'Pool C2, mass tasks, RootKit on nodes.',
      pg_0t: 'Ring-0 RootKit', pg_0d: 'Kernel-level concealment — toggle in builder, survives reboots.',
      pg_1t: 'Reset Survival', pg_1d: 'Clients reconnect after reset, quarantine, or network loss.',
      pg_2t: 'TCP + HTTP C2', pg_2d: 'Dual transport: TCP listener plus HTTP gateway and Pastebin RAW.',
      pg_3t: 'HVNC & grid', pg_3d: 'Hidden desktop stream, grouped clients, HWID/OS/AV at a glance.',
      pg_4t: 'Execute & deploy', pg_4d: 'Web, disk, memory, VBS, loader, .sys — mass deploy supported.',
      pg_5t: 'Intel on connect', pg_5d: 'Discord/Telegram alert with IP, HWID, AV, active window.',
      reviews_all: 'All reviews:',
      pill_rk: 'Ring-0 RootKit', pill_rs: 'Reset Survival', pill_c2: 'TCP + HTTP C2', pill_hvnc: 'HVNC',
      pill_exec: 'Execute file', pill_stealer: 'Stealer', pill_botnet: 'Botnet pool', pill_hidden: 'Hidden tools',
      pill_builder: 'Builder', pill_bypass: 'Bypass pack',
      cart_title: 'Shopping Cart', cart_sub: 'Review items · proceed to secure checkout.',
      cart_empty: 'Your cart is empty.', cart_view_sub: 'View Subscription',
      cart_pid: 'Product ID', cart_item: 'Item', cart_added: 'Added', cart_price: 'Price', cart_remove: 'Remove',
      cart_items: 'Items', cart_subtotal: 'Subtotal', cart_discount: 'Discount', cart_total: 'Total',
      cart_promo_h: 'Promo code', cart_promo_ph: 'UwURAT, UwUPay...', cart_promo_apply: 'Apply', cart_promo_remove: 'Remove promo',
      cart_checkout_h: 'Checkout', cart_email: 'Email', cart_tg: 'Telegram Username', cart_or: 'or',
      cart_choose_pay: 'Choose Payment', cart_view_status: 'View Payment Status',
      donate_amount: 'Amount (USD equivalent)', donate_btn: 'Donate with Crypto',
      donate_hint: 'Choose a network in the payment window. Send the amount you entered (or more). No account required.',
      modal_add_title: 'Add to Cart', modal_add_btn: 'Add to Cart', modal_cancel: 'Cancel',
      gw_online: 'Online', gw_title: 'SECURE_GATEWAY · UwU', gw_select: 'Select Payment Protocol',
      gw_sub: 'Choose a network · send the exact total shown',
      gw_terms: 'I accept the Terms of Service. Digital goods are non-refundable once delivered.',
      gw_paid: 'I Paid', gw_continue: 'Continue to payment instructions',
      gw_step1: '1. Copy wallet address', gw_step2: '2. Open @CryptoBot in Telegram or any wallet (Trust Wallet, etc.)',
      gw_step3: '3. Select coin & network, send the exact amount below', gw_step4: '4. Paste TX hash or payment note (optional)',
      gw_exact: 'Exact amount to send', gw_unique_hint: 'Cents identify your payment — do not round.',
      gw_receipt_ph: 'TX hash or payment comment from wallet',
      gw_receipt_photo: 'Attach payment screenshot',
      gw_proof_required: 'Attach a payment screenshot or paste TX hash (min 8 characters) before confirming.',
      status_receipt_pick: 'Choose image',
      status_submit_receipt: 'Send receipt photo',
      status_receipt_sent: 'Receipt sent.',
      status_receipt_need: 'Choose a receipt image first.',
      status_rejected_title: 'Payment declined',
      status_rejected_badge: 'Not found',
      status_rejected_msg: 'Payment was not found or was declined.',
      status_rejected_hint: 'Check TX hash or contact support with Order ID.',
      status_confirmed_title: 'Payment confirmed',
      status_confirmed_badge: 'Confirmed',
      status_confirmed_msg: 'Payment confirmed. Delivery will follow.',
      gw_receipt_too_big: 'Image too large (max 4 MB).',
      gw_open_cryptobot: 'Open CryptoBot in Telegram',
      donate_done: 'Thank you — close', donate_suggested: 'Suggested amount', donate_any: 'You may send more. No order or verification required.',
      donate_thanks: 'Thank you for your support!',
      legal_title: 'Legal notice & disclaimer', legal_p1: 'All software is provided for educational and authorized security research only. You use it entirely at your own risk.',
      legal_p2: 'The seller is not responsible for harm, misuse, or illegal use. Using systems without the owner\'s permission may violate laws in your country.',
      legal_p3: 'By using this site or purchasing products you confirm you are of legal age, act on your own responsibility, and accept our Terms of Service.',
      gw_custom: 'Custom Order', gw_build: 'BUILD YOUR PROJECT',
      game_title: 'UwU Virus Run', game_hint: 'Space / tap — jump over antivirus', game_best: 'Best',
      status_verify_title: 'Payment verification', status_pending: 'Payment verification', status_await: 'Verification in progress', status_verifying: 'Checking transaction',
      status_label_verify: 'Verifying',
      status_order_id: 'Order ID', status_status: 'Status', status_product: 'Product', status_email: 'Email',
      status_tg: 'Telegram', status_total: 'Total', status_payment: 'Payment', status_created: 'Created',
      status_tx_label: 'Transaction hash (optional)', status_tx_ph: 'Paste your BTC / TRC20 / TON / SOL transaction ID',
      status_submit_tx: 'Submit TX for review', status_close: 'Close',
      status_msg_main: 'Payment verification in progress. This may take some time.',
      status_msg_optional: 'You can paste a TX hash or attach a receipt below (optional).',
      status_msg_tx_ok: 'Transaction received — verification in progress.',
      status_tx_matched: 'Transaction found. Payment verification in progress.',
      status_tx_pending: 'Transaction seen — waiting for network confirmations.',
      pay_donation: 'Donation amount', pay_total_due: 'Total due', pay_network: 'Network', pay_wallet: 'wallet',
      pay_copy: 'Copy full address', pay_copied: 'Copied!', pay_explorer_wallet: 'Wallet on explorer', pay_explorer_tx: 'Open TX',
      orders_empty: 'No pending payments.', orders_cancel: 'Cancel', orders_refund: 'Request refund',
      orders_refund_unavail: 'Refund unavailable (over 14 days)', orders_refund_req: 'Refund requested',
      orders_details: 'Details', orders_total_lbl: 'Total:', orders_payment_lbl: 'Payment:',
      orders_created_lbl: 'Created:', orders_paid_lbl: 'Paid:',
      contact_label: 'Support', contact_sub: 'Orders, delivery, and technical help.',
      terms_sub: 'Please read before purchasing any product.',
      footer_text: 'UwU Exclusive Edition · 2026',
      prod_forever: 'forever / one-time', prod_unique: 'Unique', prod_calc: 'calculated / on request',
      prod_purchase: 'Purchase', prod_continue: 'Continue', prod_donate: 'Donation',
      wait_text: 'Please wait a moment...',
      alert_contact: 'Please enter your email or Telegram username.',
      alert_donate_min: 'Enter donation amount (min $1).',
      alert_no_order: 'No pending order.', alert_tx_short: 'Paste a valid transaction hash (min 8 characters).',
      alert_tx_exists: 'TX already submitted for this order.', alert_tx_ok: 'Transaction hash submitted.',
      alert_cancel: 'Cancel this pending payment?', alert_refund_days: 'Refund is only available within 14 days after payment.',
      alert_refund_confirm: 'Request a refund for order', alert_refund_ok: 'Refund request submitted. Contact @NightWave_Coder on Telegram with your Order ID.',
      alert_custom_ok: 'Request sent. We will contact you with a price.',
      alert_custom_fail: 'Could not send request. Try again later or contact @NightWave_Coder on Telegram.',
      status_verify_progress: 'Payment verification in progress',
      online_lbl: 'online', sort_lbl: 'Sort', sort_popular: 'Popular', sort_price_low: 'Price: low to high', sort_price_high: 'Price: high to low',
      bought_lbl: 'bought', reviews_lbl: 'reviews', promo_limit: 'Promo activation limit reached.',
      review_title: 'Leave a review', review_stars: 'Stars', review_nick: 'Nickname (optional)', review_anon_hint: 'Anonymous if empty',
      review_text: 'Your review', review_send: 'Send review', review_text_req: 'Write at least a few words.',
      review_thanks: 'Thank you for your review!', review_anon: 'Anonymous', user_reviews_title: 'Buyer reviews'
    },
    ru: {
      nav_home: 'Главная', nav_sub: 'Купить', nav_donate: 'Донаты', nav_orders: 'Заказы', nav_faq: 'FAQ', nav_contact: 'Контакты', nav_terms: 'Условия', nav_cart: 'Корзина',
      hero_tag: 'Эксклюзивный Ring-0 стек', hero_sub: 'Стабильность, профит, Ring-0 · TCP + HTTP C2 · HVNC · свой RootKit · Reset Survival',
      how_title: 'Как купить', how_sub: '4 шага — только крипта, лицензия навсегда после проверки.',
      how_1t: 'Выбери товар', how_1d: 'Вкладка Подписка → Rat, бандл или инструменты в корзину.',
      how_2t: 'Корзина и промо', how_2d: 'Email + Telegram, промокод если есть.',
      how_3t: 'Оплата криптой', how_3d: 'BTC, USDT (TRC20), TON или SOL — точная сумма.',
      how_4t: 'Подтверждение', how_4d: 'I Paid → вставь TX hash — BTC/USDT проверяем автоматически.',
      changelog_title: 'UwU RAT — Changelog',
      compare_title: 'UwU vs обычная панель', compare_uwu: 'UwU Exclusive', compare_typical: 'Обычная панель',
      cmp_feat: 'Функция', cmp_rk: 'Ring-0 RootKit', cmp_rs: 'Reset Survival', cmp_c2: 'TCP + HTTP C2',
      cmp_hv: 'HVNC + стиллер', cmp_bd: 'Билдер + лоадер', cmp_al: 'Карточка коннекта',
      cmp_yes_b: '✓ Встроено', cmp_yes: '✓', cmp_dual: '✓ Двойной', cmp_int: '✓ В комплекте', cmp_full: '✓ Полный', cmp_dtg: '✓ Discord/TG',
      cmp_rare: 'Редко / плагин', cmp_unc: 'Редко', cmp_tcp: 'Часто только TCP', cmp_var: 'По-разному', cmp_bas: 'Базовый', cmp_min: 'Минимум',
      conn_title: 'Алерты подключения',
      conn_lead: 'При новом клиенте — полная карточка в Discord или Telegram: IP, страна, юзер, HWID, ОС, админ, AV, камера, активное окно, путь установки, Pastebin.',
      video_title: 'Видео обзор панели',
      video_lead: 'HVNC, файлы, процессы, билдер и массовые команды — как на скринах в галерее.',
      rat_title: 'UwU Rat — что ты получаешь',
      rat_p1: 'Не урезанная панель. Полный Ring-0 стек: билдер, свой RootKit, Reset Survival, TCP + HTTP C2 и сетка клиентов.',
      rat_p2: 'Управление — список клиентов, HVNC, файлы, реестр, процессы, execute file и массовые команды.',
      rat_p3: 'Персист — RootKit в билдере переживает перезагрузку. Reset Survival возвращает клиентов после обрывов.',
      rat_link: 'Смотреть UwU Rat в Подписке →',
      reviews_title: 'Оплаты и отзывы', reviews_lead: 'Реальные оплаты и отзывы. Больше — в Telegram (RU).',
      status_link: 'Статус сервисов',
      sub_label: 'Купить · навсегда', sub_title: 'Открой арсенал', sub_sub: 'Разовая оплата · доступ навсегда · выдача после проверки.',
      donate_label: 'Поддержка', donate_title: 'Донаты', donate_sub: 'Любая сумма в крипте. Спасибо за поддержку проекта.',
      orders_label: 'Платежи', orders_title: 'Заказы', orders_sub: 'Статус оплаты, отмена или возврат в течение 14 дней.',
      faq_label: 'Поддержка', faq_title: 'FAQ', faq_sub: 'Товары, оплата, выдача, возвраты и поддержка.',
      contact_title: 'Контакты', terms_label: 'Правила', terms_title: 'Условия использования',
      rev_0: 'Отзыв покупателя', rev_1: 'Панель + оплата', rev_2: 'USDT · 35$', rev_3: 'Отзыв в канале', rev_4: 'LZT · 50$', rev_5: 'USDT · 90$', rev_6: 'USDT · 150$', rev_7: 'Обратная связь',
      sc_rat: 'UwU Rat', sc_rat_d: 'Полный Ring-0 RAT — HVNC, стиллер, C2, RootKit.',
      sc_cry: 'UwU Cryptor', sc_cry_d: 'FUD криптор — полиморф, anti-VM.',
      sc_drop: 'UwU Dropper', sc_drop_d: 'Тихая доставка и персист.',
      sc_bot: 'UwU BotNet', sc_bot_d: 'Пул C2, массовые задачи, RootKit.',
      pg_0t: 'Ring-0 RootKit', pg_0d: 'Скрытие на уровне ядра — в билдере, переживает ребут.',
      pg_1t: 'Reset Survival', pg_1d: 'Клиенты возвращаются после сброса и обрывов сети.',
      pg_2t: 'TCP + HTTP C2', pg_2d: 'TCP + HTTP шлюз и Pastebin RAW.',
      pg_3t: 'HVNC и сетка', pg_3d: 'Скрытый рабочий стол, группы, HWID/ОС/AV.',
      pg_4t: 'Execute & deploy', pg_4d: 'Web, диск, память, VBS, лоадер, .sys — массово.',
      pg_5t: 'Интел при коннекте', pg_5d: 'Алерт в Discord/TG с IP, HWID, AV, окном.',
      reviews_all: 'Все отзывы:',
      pill_rk: 'Ring-0 RootKit', pill_rs: 'Reset Survival', pill_c2: 'TCP + HTTP C2', pill_hvnc: 'HVNC',
      pill_exec: 'Execute file', pill_stealer: 'Стиллер', pill_botnet: 'Пул ботнета', pill_hidden: 'Скрытые модули',
      pill_builder: 'Билдер', pill_bypass: 'Bypass pack',
      cart_title: 'Корзина', cart_sub: 'Проверь товары · перейди к оплате.',
      cart_empty: 'Корзина пуста.', cart_view_sub: 'В подписку',
      cart_pid: 'ID товара', cart_item: 'Товар', cart_added: 'Добавлен', cart_price: 'Цена', cart_remove: 'Удалить',
      cart_items: 'Позиций', cart_subtotal: 'Подытог', cart_discount: 'Скидка', cart_total: 'Итого',
      cart_promo_h: 'Промокод', cart_promo_ph: 'UwURAT, UwUPay...', cart_promo_apply: 'Применить', cart_promo_remove: 'Убрать промо',
      cart_checkout_h: 'Оформление', cart_email: 'Email', cart_tg: 'Telegram', cart_or: 'или',
      cart_choose_pay: 'Выбрать оплату', cart_view_status: 'Статус оплаты',
      donate_amount: 'Сумма (в USD)', donate_btn: 'Донат криптой',
      donate_hint: 'Сеть выбирается в окне оплаты. Можно отправить указанную сумму или больше. Аккаунт не нужен.',
      modal_add_title: 'В корзину', modal_add_btn: 'Добавить', modal_cancel: 'Отмена',
      gw_online: 'Онлайн', gw_title: 'SECURE_GATEWAY · UwU', gw_select: 'Выбери сеть оплаты',
      gw_sub: 'Сеть · отправь точную сумму',
      gw_terms: 'Принимаю условия. Цифровые товары после выдачи не возвращаются.',
      gw_paid: 'Я оплатил', gw_continue: 'Далее — инструкция оплаты',
      gw_step1: '1. Скопируй адрес кошелька', gw_step2: '2. Открой @CryptoBot в Telegram или кошелёк (Trust Wallet и др.)',
      gw_step3: '3. Выбери монету и сеть, отправь точную сумму ниже', gw_step4: '4. Вставь TX hash или комментарий (по желанию)',
      gw_exact: 'Точная сумма', gw_unique_hint: 'Копейки в сумме — твой платёж, не округляй.',
      gw_receipt_ph: 'TX hash или комментарий из кошелька',
      gw_receipt_photo: 'Прикрепить скрин чека',
      gw_proof_required: 'Прикрепи скрин оплаты или вставь TX hash (мин. 8 символов), затем нажми «Я оплатил».',
      status_receipt_pick: 'Выбрать фото',
      status_submit_receipt: 'Отправить фото чека',
      status_receipt_sent: 'Чек отправлен.',
      status_receipt_need: 'Сначала выбери фото чека.',
      status_rejected_title: 'Оплата отклонена',
      status_rejected_badge: 'Не найдена',
      status_rejected_msg: 'Оплата не найдена или отклонена.',
      status_rejected_hint: 'Проверь TX или напиши в поддержку с Order ID.',
      status_confirmed_title: 'Оплата подтверждена',
      status_confirmed_badge: 'Подтверждено',
      status_confirmed_msg: 'Оплата подтверждена. Выдача следует.',
      gw_receipt_too_big: 'Файл слишком большой (макс. 4 МБ).',
      gw_open_cryptobot: 'Открыть CryptoBot в Telegram',
      donate_done: 'Спасибо — закрыть', donate_suggested: 'Рекомендуемая сумма', donate_any: 'Можно отправить больше. Без заказа и проверки.',
      donate_thanks: 'Спасибо за поддержку!',
      legal_title: 'Правовое предупреждение', legal_p1: 'ПО предназначено только для обучения и легального тестирования безопасности. Всё на свой страх и риск.',
      legal_p2: 'Продавец не несёт ответственности за вред, злоупотребление или незаконное использование. Использование без разрешения владельца системы может нарушать законы вашей страны.',
      legal_p3: 'Используя сайт или покупая товары, вы подтверждаете совершеннолетие, собственную ответственность и согласие с Условиями.',
      gw_custom: 'Кастом-заказ', gw_build: 'СОБЕРИ ПРОЕКТ',
      game_title: 'UwU Virus Run', game_hint: 'Пробел / тап — прыжок', game_best: 'Рекорд',
      status_verify_title: 'Проверка оплаты', status_pending: 'Проверка оплаты', status_await: 'Идёт проверка', status_verifying: 'Проверка транзакции',
      status_label_verify: 'Проверка',
      status_order_id: 'Order ID', status_status: 'Статус', status_product: 'Товар', status_email: 'Email',
      status_tg: 'Telegram', status_total: 'Сумма', status_payment: 'Оплата', status_created: 'Создан',
      status_tx_label: 'Хеш транзакции (необязательно)', status_tx_ph: 'BTC / TRC20 / TON / SOL — ID транзакции',
      status_submit_tx: 'Отправить TX', status_close: 'Закрыть',
      status_msg_main: 'Идёт проверка оплаты. Это может занять некоторое время.',
      status_msg_optional: 'Можешь вставить TX hash или прикрепить чек ниже (необязательно).',
      status_msg_tx_ok: 'Транзакция получена — идёт проверка.',
      status_tx_matched: 'Транзакция найдена. Идёт проверка оплаты.',
      status_tx_pending: 'Транзакция в сети — ждём подтверждений.',
      pay_donation: 'Сумма доната', pay_total_due: 'К оплате', pay_network: 'Сеть', pay_wallet: 'кошелёк',
      pay_copy: 'Скопировать адрес', pay_copied: 'Скопировано!', pay_explorer_wallet: 'Кошелёк в explorer', pay_explorer_tx: 'Открыть TX',
      orders_empty: 'Нет ожидающих платежей.', orders_cancel: 'Отменить', orders_refund: 'Запросить возврат',
      orders_refund_unavail: 'Возврат недоступен (прошло 14 дней)', orders_refund_req: 'Возврат запрошен',
      orders_details: 'Подробнее', orders_total_lbl: 'Сумма:', orders_payment_lbl: 'Оплата:',
      orders_created_lbl: 'Создан:', orders_paid_lbl: 'Оплачен:',
      contact_label: 'Поддержка', contact_sub: 'Заказы, выдача и техподдержка.',
      terms_sub: 'Прочитай перед покупкой.',
      footer_text: 'UwU Exclusive Edition · 2026',
      prod_forever: 'навсегда / разово', prod_unique: 'Уникально', prod_calc: 'расчёт / по запросу',
      prod_purchase: 'Купить', prod_continue: 'Далее', prod_donate: 'Донат',
      wait_text: 'Подожди немного...',
      alert_contact: 'Укажи email или Telegram.',
      alert_donate_min: 'Минимум $1 для доната.',
      alert_no_order: 'Нет активного заказа.', alert_tx_short: 'Вставь корректный хеш (мин. 8 символов).',
      alert_tx_exists: 'TX уже отправлен для этого заказа.', alert_tx_ok: 'Хеш транзакции отправлен.',
      alert_cancel: 'Отменить ожидающий платёж?', alert_refund_days: 'Возврат только в течение 14 дней после оплаты.',
      alert_refund_confirm: 'Запросить возврат для заказа', alert_refund_ok: 'Запрос отправлен. Напиши @NightWave_Coder в Telegram с Order ID.',
      alert_custom_ok: 'Запрос отправлен. Свяжемся с ценой.',
      alert_custom_fail: 'Не удалось отправить. Попробуй позже или Telegram @NightWave_Coder.',
      status_verify_progress: 'Идёт проверка оплаты',
      online_lbl: 'онлайн', sort_lbl: 'Сортировка', sort_popular: 'Популярные', sort_price_low: 'Цена: дешевле', sort_price_high: 'Цена: дороже',
      bought_lbl: 'купили', reviews_lbl: 'отзывов', promo_limit: 'Лимит активаций промокода исчерпан.',
      review_title: 'Оставить отзыв', review_stars: 'Звёзды', review_nick: 'Ник (необязательно)', review_anon_hint: 'Без ника — анонимно',
      review_text: 'Текст отзыва', review_send: 'Отправить отзыв', review_text_req: 'Напиши отзыв (минимум несколько слов).',
      review_thanks: 'Спасибо за отзыв!', review_anon: 'Анонимно', user_reviews_title: 'Отзывы покупателей'
    }
  };

  const PRODUCT_I18N = {
    ru: {
      'UWU-001': {
        name: 'UwU Rat', badge: 'Exclusive',
        desc: 'Полный Ring-0 RAT: свой RootKit, Reset Survival, TCP + HTTP C2, HVNC, recovery, execute-file, скрытые модули, билдер, стиллер, SDK. Лицензия навсегда.',
        tags: ['RAT', 'HVNC', 'C2'],
        features: ['Ring-0 RootKit', 'Reset Survival', 'TCP + HTTP C2', 'HVNC и сетка', 'Execute file', 'Recovery паролей', 'Скрытые модули', 'Билдер + лоадер', 'Стиллер', 'Массовые команды', 'Plugin SDK']
      },
      'UWU-002': {
        name: 'UwU Cryptor', badge: 'FUD',
        desc: 'FUD криптор для native и .NET: полиморфный стаб, шифрование строк, anti-analysis.',
        tags: ['Криптор', 'Обфускация', 'FUD'],
        features: ['Native и .NET', 'Полиморфный стаб', 'Шифрование строк', 'Anti-VM', 'Метаданные', 'Иконки', 'Пакетная сборка', 'Обход сигнатур', 'Профили', 'Лицензия навсегда']
      },
      'UWU-003': {
        name: 'UwU Dropper', badge: 'Stealth',
        desc: 'Дроппер для тихих цепочек: стадии, персист, UAC, минимальный след на диске.',
        tags: ['Dropper', 'Deploy', 'Silent'],
        features: ['Стадированная загрузка', 'Тихая установка', 'Персист', 'UAC bypass', 'Инжект', 'Автозагрузка', 'Малый размер', 'URL / file', 'Без логов', 'Разовая лицензия']
      },
      'UWU-004': {
        name: 'UwU BotNet', badge: 'Premium',
        desc: 'C2 ботнета: RootKit на нодах, Reset Survival, пул, гео-фильтры, массовые задачи.',
        tags: ['BotNet', 'Сеть', 'C2'],
        features: ['Центральный C2', 'Свой RootKit', 'Reset Survival', 'Пул и гео', 'Очередь задач', 'Массовый execute', 'Обновления', 'Статистика', 'Прокси', 'API']
      },
      'UWU-BND01': {
        name: 'Rat + Cryptor Bundle', badge: '−10%',
        desc: 'UwU Rat + Cryptor — $117 (было $130). Промо UwUBundle10 ещё −10% в корзине.',
        tags: ['Бандл', 'RAT', 'Crypter'],
        features: ['UwU Rat навсегда', 'Cryptor навсегда', '−10% в бандле', 'UwUBundle10', 'Лучшая цена']
      },
      'UWU-005': {
        name: 'Custom Site / Software', badge: 'Уникально',
        desc: 'Сайт или софт под заказ: мастер с ценой или уникальное ТЗ — цена вручную.',
        tags: ['Кастом', 'Dev', 'Квота'],
        features: ['Desktop', 'Web', 'Калькулятор', 'Ручные квоты', 'Discord / email', 'Гибкий scope']
      }
    }
  };

  const GALLERY_I18N_RU = [
    { tag: 'UWU RAT', title: 'Панель управления', desc: 'Exclusive Edition — HVNC, стиллер, RootKit, пул ботнета.' },
    { tag: 'UWU RAT', title: 'Дашборд', desc: 'CPU, RAM, трафик, порт 1616.' },
    { tag: 'Стиллер', title: 'Восстановление паролей', desc: 'Steam, Telegram, браузеры, Discord.' },
    { tag: 'UWU RAT', title: 'Сетка клиентов', desc: 'HWID, юзер, ОС, AV, админ.' },
    { tag: 'Модули', title: 'Скрытые инструменты', desc: 'TCP spam, блок CMD/PS, Wi-Fi off.' },
    { tag: 'Инструменты', title: 'Диспетчер процессов', desc: 'Удалённый список процессов.' },
    { tag: 'Деплой', title: 'Execute File', desc: 'Web, диск, память, VBS, лоадер.' },
    { tag: 'Билдер', title: 'C2 подключение', desc: 'IP, Pastebin, HTTP, ngrok.' },
    { tag: 'Билдер', title: 'Настройки', desc: 'Mutex, RootKit, anti-VM, Telegram.' },
    { tag: 'Билдер', title: 'Лоадер', desc: 'XOR-загрузчик JAR/EXE.' },
    { tag: 'Модули', title: 'Fun & Locker', desc: 'Локер, скример.' },
    { tag: 'BotNet', title: 'Пул ботнета', desc: 'Массовые задачи, RootKit.' },
    { tag: 'Модули', title: 'Клиппер', desc: 'Подмена BTC/ETH/LTC.' },
    { tag: 'Модули', title: 'Майнер', desc: 'Пул, кошелёк, инжект.' }
  ];

  const CHANGELOG_I18N = {
    en: [
      { version: 'v3.4.0', date: 'May 2026', items: ['Added new HTTP connect', 'Update GUI'] },
      { version: 'v3.3.0', date: 'May 2026', items: ['Update Stub', 'New cryptor [FUD]', 'Added Custom RootKit Ring 0'] },
      { version: 'v3.0.0', date: 'January 2025', items: ['Added new stealer'] }
    ],
    ru: [
      { version: 'v3.4.0', date: 'May 2026', items: ['Добавлен новый HTTP connect', 'Обновлён GUI'] },
      { version: 'v3.3.0', date: 'May 2026', items: ['Обновлён Stub', 'Новый криптор [FUD]', 'Добавлен Custom RootKit Ring 0'] },
      { version: 'v3.0.0', date: 'January 2025', items: ['Добавлен новый stealer'] }
    ]
  };

  let siteLang = localStorage.getItem('uwu_lang') || 'en';

  function t(key) { return (I18N[siteLang] && I18N[siteLang][key]) || I18N.en[key] || key; }

  function productField(p, field) {
    if (!p) return '';
    const ru = siteLang === 'ru' && PRODUCT_I18N.ru[p.id];
    if (ru && ru[field] != null) {
      if (field === 'tags' || field === 'features') return ru[field];
      return ru[field];
    }
    return p[field];
  }

  function galleryItem(index) {
    if (siteLang === 'ru' && GALLERY_I18N_RU[index]) return GALLERY_I18N_RU[index];
    return null;
  }

  function translateCompareTable() {
    document.querySelectorAll('[data-i18n-cmp]').forEach(el => {
      const v = t(el.dataset.i18nCmp);
      if (v) el.textContent = v;
    });
  }

  function applyI18n() {
    document.documentElement.lang = siteLang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (!k) return;
      const v = t(k);
      if (v && v !== k) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const k = el.getAttribute('data-i18n-html');
      if (!k) return;
      const v = t(k);
      if (v && v !== k) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const k = el.getAttribute('data-i18n-ph');
      if (k) el.placeholder = t(k);
    });
    const heroSub = document.getElementById('heroSub');
    if (heroSub) heroSub.textContent = t('hero_sub');
    const statusLink = document.getElementById('statusPageLink');
    if (statusLink) {
      statusLink.href = (location.protocol === 'file:' || !location.hostname)
        ? 'status/index.html' : (location.origin + '/status');
    }
    const btn = document.getElementById('langToggle');
    if (btn) btn.textContent = siteLang === 'en' ? 'RU' : 'EN';
    const cc = document.getElementById('cartCount');
    const cn = cc ? cc.textContent : '0';
    const cartBtn = document.getElementById('btnCart');
    if (cartBtn && cc) cartBtn.innerHTML = t('nav_cart') + ' <span class="cart-count' + (cn === '0' ? ' empty' : '') + '" id="cartCount">' + cn + '</span>';
    if (typeof global.updateSlideInfo === 'function') global.updateSlideInfo();
    if (typeof global.renderPowerGrid === 'function') global.renderPowerGrid();
    if (typeof global.layoutReviewsCarousel === 'function') global.layoutReviewsCarousel();
    renderChangelog();
    translateCompareTable();
    if (global.UwuPagesI18n) global.UwuPagesI18n.renderLegalPages(siteLang);
    if (typeof global.renderProductsGrid === 'function') global.renderProductsGrid();
    if (typeof global.renderCart === 'function') global.renderCart();
    if (typeof global.renderOrdersPage === 'function') global.renderOrdersPage();
    if (typeof global.renderConnectionLogDemo === 'function') global.renderConnectionLogDemo();
    if (typeof global.renderPayDetail === 'function' && document.getElementById('modalGateway')?.classList.contains('open')) global.renderPayDetail();
    if (typeof global.refreshOpenStatusScreen === 'function') global.refreshOpenStatusScreen();
    if (typeof global.refreshLightboxI18n === 'function') global.refreshLightboxI18n();
  }

  function setLang(l) {
    siteLang = l === 'ru' ? 'ru' : 'en';
    localStorage.setItem('uwu_lang', siteLang);
    applyI18n();
    if (window.UwuBanner) window.UwuBanner.reload();
    if (window.UwuOverlay) window.UwuOverlay.reload();
  }

  function renderChangelog() {
    const el = document.getElementById('changelogList');
    if (!el) return;
    const blocks = CHANGELOG_I18N[siteLang] || CHANGELOG_I18N.en;
    el.innerHTML = blocks.map(block => {
      const heading = block.version ? '[' + block.version + '] — ' + block.date : block.date;
      return '<article class="changelog-item"><time>' + heading + '</time><ul>' +
        block.items.map(i => '<li>' + i + '</li>').join('') + '</ul></article>';
    }).join('');
  }

  global.UwuApi = { apiNotify, apiVerifyTx, apiAllocateAmount, buildNotifySecret };
  global.UwuI18n = { t, setLang, applyI18n, galleryItem, productField, siteLang: () => siteLang };
  global.renderChangelog = renderChangelog;

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('langToggle')?.addEventListener('click', () => setLang(siteLang === 'en' ? 'ru' : 'en'));
    renderChangelog();
    applyI18n();
  });
})(window);
