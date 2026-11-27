/* Payment networks — loaded before main script */
window.UWU_PAY = {
  cryptobotUrl: 'https://t.me/send?start=IVHEn47mRJKc',
  coinSvg: {
    btc: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#F7931A"/><path fill="#fff" d="M18.8 14.1c.3-2-1.2-3.1-3.3-3.8l.7-2.7-1.6-.4-.7 2.6c-.4-.1-.9-.2-1.4-.3l.7-2.7-1.6-.4-.7 2.6c-.3-.1-.7-.2-1-.2l-2.2-.6-.5 1.9s1.2.3 1.2.3c.7.2.8.6.8 1l-.8 3.2c0 0 .1 0 .2.1h-.2l-1.1 4.5c-.1.2-.3.5-.8.4 0 0-1.2-.3-1.2-.3l-.9 2.1 2.1.5c.4.1.8.2 1.2.3l-.7 2.8 1.6.4.7-2.8c.5.1.9.2 1.4.3l-.7 2.8 1.6.4.7-2.7c2.9.5 5.1.3 6-2.3.7-2.2 0-3.5-1.5-4.3 1.1-.3 1.9-1 2.1-2.6zm-3.8 5.3c-.5 2.1-4.1 1-5.3.7l.9-3.7c1.2.3 5 .9 4.4 3zm.5-5.4c-.5 1.9-3.5.9-4.5.7l.9-3.5c1 .3 4.2.8 3.6 2.8z"/></svg>',
    usdt: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#26A17B"/><path fill="#fff" d="M17.9 17.4v-.1c-.1 0-.6.03-1.6.03-1.2 0-2-.03-2.1-.03v.1c-4.1-.2-7.1-.9-7.1-1.7s3-.9 7.1-1.7v2.7c.1 0 .6.03 2.1.03 1.5 0 2-.03 2.1-.03v-2.7c4.1.8 7.1 1.5 7.1 1.7s-3 1.5-7.1 1.7zm0-3.7c-.1 0-.6.03-1.6.03-1.2 0-2-.03-2.1-.03V8.4c.1 0 .6-.03 2.1-.03 1.5 0 2 .03 2.1.03v5.3zM17.9 22v.1c-.1 0-.6.03-1.6.03-1.2 0-2-.03-2.1-.03V19.4c-4.1.2-7.1.9-7.1 1.7s3 1.5 7.1 1.7z"/></svg>',
    usdt_base: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#0052FF"/><circle cx="16" cy="16" r="10" fill="#26A17B"/><text x="16" y="20" text-anchor="middle" fill="#fff" font-size="8" font-weight="700">$</text></svg>',
    ton: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#0098EA"/><path fill="#fff" d="M16.6 21.8L22.7 9.2H18.5l-2.9 6.8-2.9-6.8H9.3l6.1 12.6c.3.6.9 1 1.6 1h.6c.7 0 1.3-.4 1.6-1z"/></svg>',
    sol: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#9945FF"/><path fill="#fff" d="M10.2 19.1c.2-.2.5-.3.8-.3h11.5c.5 0 .7.6.4.9l-1.9 1.9c-.2.2-.5.3-.8.3H8.7c-.5 0-.7-.6-.4-.9l1.9-1.9zm-1.9-3.8c.2-.2.5-.3.8-.3h11.5c.5 0 .7.6.4.9l-1.9 1.9c-.2.2-.5.3-.8.3H6.8c-.5 0-.7-.6-.4-.9l1.9-1.9zm3.8-3.8c.2-.2.5-.3.8-.3h11.5c.5 0 .7.6.4.9l-1.9 1.9c-.2.2-.5.3-.8.3h-11.5c-.5 0-.7-.6-.4-.9l1.9-1.9z"/></svg>',
    eth: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#627EEA"/><path fill="#fff" fill-opacity=".9" d="M16.5 4v8.2l6.5 2.9-6.5-11.1zM16.5 4L10 15.1l6.5-2.9V4zM16.5 21.6v6.4l6.6-9.1-6.6 2.7zM16.5 28V21.6l-6.5-2.7 6.5 9.1zM23 17.3l-6.5 4.3V16.2l6.5 1.1zM10 17.3l6.5 3.3V16.2L10 17.3z"/></svg>',
    etc: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#328332"/><path fill="#fff" d="M16 6l-1 9.5 1 1.2 1-1.2L16 6zm0 12.2l-1 1.2 1 8.6 1-8.6-1-1.2z"/></svg>',
    trx: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#EF0027"/><path fill="#fff" d="M8 10h16l-8 14 4-14H8zm4 6l6 10-4-10H12z"/></svg>',
    bnb: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#F3BA2F"/><path fill="#fff" d="M12.1 14.5L16 10.6l3.9 3.9 2.3-2.3L16 6l-6.2 6.2 2.3 2.3zm-4.6 4.6L10.6 16l2.3 2.3-2.3 2.3-2.3-2.3zm4.6 4.6L16 25.4l3.9-3.9 2.3 2.3L16 28l-6.2-6.2 2.3-2.3zm9.2-4.6l2.3 2.3L21.4 16l2.3-2.3 2.3 2.3-2.3 2.3zm-4.6-9.2l2.3-2.3L16 10.6l-2.3 2.3 2.3 2.3z"/></svg>',
    doge: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#C2A633"/><text x="16" y="21" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">Ð</text></svg>',
    ltc: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#345D9D"/><text x="16" y="21" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">Ł</text></svg>',
    cryptobot: '<svg class="coin-logo" viewBox="0 0 32 32"><circle cx="16" cy="16" r="16" fill="#229ED9"/><path fill="#fff" d="M11 10h10c2 0 3 1.2 3 3v6c0 1.8-1 3-3 3H14l-4 3v-3c-1.2 0-2-.8-2-2v-7c0-1.8 1-3 3-3zm5 5v4h2v-4h-2zm-4 0v4h2v-4h-2z"/></svg>'
  },
  explorer: {
    btc: { addr: a => 'https://mempool.space/address/' + encodeURIComponent(a), tx: t => 'https://mempool.space/tx/' + encodeURIComponent(t) },
    usdt: { addr: a => 'https://tronscan.org/#/address/' + encodeURIComponent(a), tx: t => 'https://tronscan.org/#/transaction/' + encodeURIComponent(t) },
    trx: { addr: a => 'https://tronscan.org/#/address/' + encodeURIComponent(a), tx: t => 'https://tronscan.org/#/transaction/' + encodeURIComponent(t) },
    ton: { addr: a => 'https://tonviewer.com/' + encodeURIComponent(a), tx: t => 'https://tonviewer.com/transaction/' + encodeURIComponent(t) },
    sol: { addr: a => 'https://solscan.io/account/' + encodeURIComponent(a), tx: t => 'https://solscan.io/tx/' + encodeURIComponent(t) },
    eth: { addr: a => 'https://etherscan.io/address/' + encodeURIComponent(a), tx: t => 'https://etherscan.io/tx/' + encodeURIComponent(t) },
    etc: { addr: a => 'https://blockscout.com/etc/mainnet/address/' + encodeURIComponent(a), tx: t => 'https://blockscout.com/etc/mainnet/tx/' + encodeURIComponent(t) },
    bnb: { addr: a => 'https://bscscan.com/address/' + encodeURIComponent(a), tx: t => 'https://bscscan.com/tx/' + encodeURIComponent(t) },
    usdt_base: { addr: a => 'https://basescan.org/address/' + encodeURIComponent(a), tx: t => 'https://basescan.org/tx/' + encodeURIComponent(t) }
  },
  list: [
    { id: 'cryptobot', sym: 'BOT', label: 'CryptoBot', network: 'Telegram · @CryptoBot', type: 'link', addr: 'https://t.me/send?start=IVHEn47mRJKc', warn: 'Pay inside Telegram CryptoBot only.', coins: 'USDT, TON, SOL, TRX, BTC, ETH, DOGE, LTC, BNB' },
    { id: 'btc', sym: 'BTC', label: 'Bitcoin', network: 'Bitcoin', type: 'wallet', addr: 'bc1qhc6cxtmw8pskz89hqau7tje7qqhk8p6djpsqde', warn: 'BTC only · Bitcoin network.' },
    { id: 'eth', sym: 'ETH', label: 'Ethereum', network: 'Ethereum (ERC-20)', type: 'wallet', addr: '0x709394e339cc7a25d9E8C29b24a732f1C5430650', warn: 'ETH / ERC-20 on Ethereum mainnet only.' },
    { id: 'etc', sym: 'ETC', label: 'Ethereum Classic', network: 'ETC', type: 'wallet', addr: '0xA8A2Dc07bca76DDABD9b37Abefa7d78a30e543Ec', warn: 'ETC network only — not ETH.' },
    { id: 'bnb', sym: 'BNB', label: 'BNB', network: 'BNB Smart Chain (BEP-20)', type: 'wallet', addr: '0x709394e339cc7a25d9E8C29b24a732f1C5430650', warn: 'BSC (BEP-20) only — not Ethereum.' },
    { id: 'usdt_base', sym: 'USDT', label: 'USDT Base', network: 'USDT · Base chain', type: 'wallet', addr: '0x709394e339cc7a25d9E8C29b24a732f1C5430650', warn: 'USDT on Base network only.' },
    { id: 'usdt', sym: 'USDT', label: 'USDT TRC20', network: 'TRON (TRC-20)', type: 'wallet', addr: 'TJ1EmfdNTkTQbuYoErvhpkWEMm7CNSsmf7', warn: 'USDT via TRC20 only.' },
    { id: 'trx', sym: 'TRX', label: 'TRON', network: 'TRON', type: 'wallet', addr: 'TJ1EmfdNTkTQbuYoErvhpkWEMm7CNSsmf7', warn: 'TRX on TRON network.' },
    { id: 'ton', sym: 'TON', label: 'TON', network: 'The Open Network', type: 'wallet', addr: 'UQBbiCljUtQb9jKiW8TanKdNgc78Ru0Vz_W31d93Q10f_Sfa', warn: 'TON only.' },
    { id: 'sol', sym: 'SOL', label: 'Solana', network: 'Solana', type: 'wallet', addr: '3JoWZ8M6K9hqQErqEE3M7HfhEdLjfNqEDmKDK8XB7zYP', warn: 'SOL only.' }
  ],
  guide(lang, id) {
    const L = lang === 'ru' ? 'ru' : 'en';
    const g = {
      cryptobot: {
        en: ['Open CryptoBot in Telegram: @CryptoBot or use the pay link below.', 'Tap Pay / Send → choose coin: USDT, TON, SOL, TRX, BTC, ETH, DOGE, LTC, or BNB.', 'Enter the exact USD amount shown on the site (with cents).', 'After sending, return to the site and tap «I Paid» (for purchases).'],
        ru: ['Открой CryptoBot в Telegram: @CryptoBot или ссылку оплаты ниже.', 'Pay / Send → выбери монету: USDT, TON, SOL, TRX, BTC, ETH, DOGE, LTC, BNB.', 'Введи точную сумму с сайта (с копейками).', 'После отправки на сайте нажми «Я оплатил» (для покупок).']
      },
      btc: {
        en: ['Copy the BTC address below.', 'Open Trust Wallet, Exodus, CryptoBot, or any Bitcoin wallet.', 'Network: Bitcoin only. Paste address, enter exact amount, send.', 'Optional: paste TX hash on the site after «I Paid».'],
        ru: ['Скопируй BTC-адрес ниже.', 'Trust Wallet, Exodus, CryptoBot или другой BTC-кошелёк.', 'Сеть: только Bitcoin. Адрес + точная сумма.', 'По желанию: TX hash после «Я оплатил».']
      },
      eth: {
        en: ['Copy the Ethereum address (0x…).', 'Use MetaMask, Trust Wallet, CryptoBot, or exchange withdraw.', 'Network: Ethereum mainnet (ERC-20). Wrong network = lost funds.', 'Send the exact amount shown, then confirm on site.'],
        ru: ['Скопируй адрес Ethereum (0x…).', 'MetaMask, Trust Wallet, CryptoBot или вывод с биржи.', 'Сеть: Ethereum mainnet. Неверная сеть = потеря средств.', 'Точная сумма → «Я оплатил».'],
      },
      etc: {
        en: ['Copy the ETC address.', 'Wallet must support Ethereum Classic (not ETH).', 'Send exact amount on ETC network.', 'Confirm payment on the site.'],
        ru: ['Скопируй адрес ETC.', 'Кошелёк с поддержкой Ethereum Classic (не ETH).', 'Точная сумма в сети ETC.', 'Подтверди на сайте.'],
      },
      bnb: {
        en: ['Copy the BSC address (same 0x format).', 'Trust Wallet / MetaMask → select BNB Smart Chain (BEP-20).', 'Do not send via Ethereum network.', 'Exact amount → «I Paid».'],
        ru: ['Скопируй адрес BSC (0x…).', 'Trust / MetaMask → BNB Smart Chain (BEP-20).', 'Не отправляй через Ethereum.', 'Точная сумма → «Я оплатил».'],
      },
      usdt_base: {
        en: ['Copy the Base address.', 'In wallet choose USDT on Base network (Coinbase Wallet, Trust, etc.).', 'Not TRC20, not ERC20 — Base only.', 'Send exact USDT amount.'],
        ru: ['Скопируй адрес Base.', 'В кошельке USDT в сети Base (Coinbase Wallet, Trust…).', 'Не TRC20 и не Ethereum — только Base.', 'Точная сумма USDT.'],
      },
      usdt: {
        en: ['Copy the TRON (T…) address.', 'CryptoBot, Trust Wallet, or TRON-compatible wallet.', 'Asset: USDT · Network: TRC20 / TRON.', 'Exact amount, then «I Paid».'],
        ru: ['Скопируй адрес TRON (T…).', 'CryptoBot, Trust Wallet или TRON-кошелёк.', 'USDT · сеть TRC20 / TRON.', 'Точная сумма → «Я оплатил».'],
      },
      trx: {
        en: ['Copy the TRX address (T…).', 'Send native TRX on TRON network.', 'CryptoBot or TRON wallet.', 'Exact amount for your order.'],
        ru: ['Скопируй адрес TRX (T…).', 'Нативный TRX в сети TRON.', 'CryptoBot или TRON-кошелёк.', 'Точная сумма заказа.'],
      },
      ton: {
        en: ['Copy the TON address.', 'TON Wallet, CryptoBot, or @wallet in Telegram.', 'Network: TON only.', 'Exact amount → confirm on site.'],
        ru: ['Скопируй TON-адрес.', 'TON Wallet, CryptoBot или @wallet.', 'Только сеть TON.', 'Точная сумма → подтверждение.'],
      },
      sol: {
        en: ['Copy the Solana address.', 'Phantom, Trust Wallet, or CryptoBot (SOL).', 'Network: Solana only.', 'Exact amount, then «I Paid».'],
        ru: ['Скопируй Solana-адрес.', 'Phantom, Trust Wallet или CryptoBot.', 'Только Solana.', 'Точная сумма → «Я оплатил».'],
      }
    };
    return (g[id] || g.btc)[L];
  }
};
