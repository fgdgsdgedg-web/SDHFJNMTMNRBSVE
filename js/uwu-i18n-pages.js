/* FAQ, Terms, Contact — full legal pages (EN / RU) */
(function (global) {
  const TG = '<a href="https://t.me/NightWave_Coder" target="_blank" rel="noopener">@NightWave_Coder</a>';
  const REV = '<a href="https://t.me/wavebanan" target="_blank" rel="noopener">@wavebanan</a>';
  const HUB = '<a href="https://t.me/WaveSouls2837" target="_blank" rel="noopener">@WaveSouls2837</a>';

  const LEGAL_WARN_EN = `
<div class="content-block faq-legal-block" style="border-color:rgba(248,113,113,.4)">
<h2>⚠ Important legal notice</h2>
<p><strong>UwU Exclusive Edition</strong> sells digital software and related services. Nothing on this site is legal, tax, or investment advice.</p>
<p>All products are offered <strong>strictly for education, authorized penetration testing, and security research</strong> on systems you own or have <strong>written permission</strong> to test.</p>
<p><strong>The operator, developers, and affiliates are not responsible</strong> for how you use any product, for damage to data or systems, for loss of profit, or for criminal or civil consequences of misuse.</p>
<p>By browsing, purchasing, or downloading you confirm you are <strong>18+</strong> (or legal age in your country), act on your own behalf, and accept these Terms in full.</p>
</div>`;

  const LEGAL_WARN_RU = `
<div class="content-block faq-legal-block" style="border-color:rgba(248,113,113,.4)">
<h2>⚠ Важное правовое предупреждение</h2>
<p><strong>UwU Exclusive Edition</strong> — продажа цифрового ПО и услуг. Сайт не даёт юридических, налоговых или инвестиционных консультаций.</p>
<p>Товары предназначены <strong>только для обучения, легального пентеста и исследований безопасности</strong> на системах, которыми вы владеете или имеете <strong>письменное разрешение</strong> владельца.</p>
<p><strong>Оператор, разработчики и партнёры не несут ответственности</strong> за ваше использование, ущерб данным или системам, упущенную выгоду или уголовные/гражданские последствия злоупотребления.</p>
<p>Заходя на сайт, оплачивая или скачивая, вы подтверждаете <strong>18+</strong> (или возраст по закону страны), действуете от своего имени и принимаете Условия полностью.</p>
</div>`;

  const PAGES = {
    en: {
      faq: LEGAL_WARN_EN + `
<p class="legal-doc-meta">UwU Exclusive Edition · FAQ · Last updated: May 2026</p>
<div class="content-block"><h2>General</h2><ul>
<li><strong>What is UwU Exclusive?</strong> — Digital storefront for UwU Rat, Cryptor, Dropper, BotNet, custom development, and donations. Default: one-time payment, lifetime license unless your custom quote says otherwise.</li>
<li><strong>What is UwU Rat?</strong> — Flagship remote-administration stack: builder, live clients, HVNC, stealer, file manager, plugins, Ring-0 components as advertised on the site.</li>
<li><strong>Who may purchase?</strong> — Adults who can legally receive and use such software in their jurisdiction. You alone decide whether your use is lawful.</li>
<li><strong>Support</strong> — Telegram ${TG}. Always include <strong>Order ID</strong> (ORD-…).</li>
<li><strong>Official channels</strong> — Reviews ${REV} · Hub ${HUB}</li>
</ul></div>
<div class="content-block"><h2>Products &amp; pricing</h2><ul>
<li><strong>UwU Rat (UWU-001)</strong> — $100 · full stack.</li>
<li><strong>UwU Cryptor (UWU-002)</strong> — $30 · crypter.</li>
<li><strong>UwU Dropper (UWU-003)</strong> — $50 · staged delivery.</li>
<li><strong>UwU BotNet (UWU-004)</strong> — $250 · pool &amp; mass tasks.</li>
<li><strong>Custom (UWU-005)</strong> — wizard estimate or manual quote.</li>
<li><strong>Bundle / multiple items</strong> — one cart, one checkout total.</li>
</ul></div>
<div class="content-block"><h2>Promo codes</h2><p>Enter your code in the cart before checkout (not on donations). Public promo lists are not published.</p></div>
<div class="content-block"><h2>Payment</h2><ul>
<li><strong>Cryptocurrency only</strong> — BTC, ETH, ETC, BNB, USDT (TRC20/Base), TRX, TON, SOL, CryptoBot where shown.</li>
<li><strong>Exact amount</strong> — pay the USD total shown (with unique cents when allocated). Underpayment delays or blocks confirmation.</li>
<li><strong>Wrong network / wrong coin</strong> — generally <strong>non-recoverable</strong>. Read on-screen warnings.</li>
<li><strong>Donations</strong> — voluntary; no product delivery; usually non-refundable.</li>
</ul></div>
<div class="content-block"><h2>Checkout, verification &amp; delivery</h2><ul>
<li><strong>Flow</strong> — Cart → contact (email/Telegram) → crypto → «I Paid» → optional TX hash &amp; receipt photo.</li>
<li><strong>Verification</strong> — manual and/or on-chain review within the <strong>24-hour</strong> window on the status screen.</li>
<li><strong>Delivery</strong> — license files, credentials, or links via the contacts you provided, after confirmation.</li>
<li><strong>Orders tab</strong> — track status; cancel while pending; refund request within 14 days where available.</li>
</ul></div>
<div class="content-block"><h2>Refunds &amp; cancellations</h2><ul>
<li><strong>Before confirmation</strong> — cancel pending orders in Orders when the button is available.</li>
<li><strong>Within 14 days</strong> of payment confirmation — refund request via Orders; approval not guaranteed for delivered digital goods.</li>
<li><strong>After delivery</strong> — sales are generally final except where mandatory consumer law applies.</li>
<li><strong>Approved refunds</strong> — sent in crypto; network fees may be deducted.</li>
</ul></div>
<div class="content-block"><h2>Law, misuse &amp; your responsibility</h2>
<p>Misuse may violate laws including (examples, not exhaustive):</p>
<ul>
<li><strong>United States</strong> — Computer Fraud and Abuse Act (CFAA), Wire Fraud, state computer crime statutes.</li>
<li><strong>European Union / UK</strong> — national computer misuse / unauthorized access laws, GDPR if you process personal data without a lawful basis.</li>
<li><strong>Russia &amp; CIS</strong> — articles on illegal access to computer information, creation/distribution of malware (e.g. Russian Criminal Code — consult local counsel).</li>
<li><strong>Other countries</strong> — cybercrime, fraud, identity theft, interception of communications, copyright infringement.</li>
</ul>
<p><strong>Prohibited:</strong> deploying on devices you do not own or lack written authorization for; stealing data; ransomware; DDoS; targeting critical infrastructure; harming minors; any activity that violates applicable law.</p>
<p>We may refuse service, cancel orders, or revoke licenses if we suspect fraud, abuse, or illegal purpose. We do not monitor all customer activity but cooperate with lawful requests when required.</p>
</div>
<div class="content-block"><h2>Custom orders</h2><ul>
<li>Wizard builds a quote from selected options; unique projects need a written brief — price set manually.</li>
<li>Scope, timeline, and refund rules for custom work are defined in your agreed quote.</li>
</ul></div>
<div class="content-block"><h2>Help</h2><ul>
<li>Payment not confirmed? — wait for the 24h timer, submit TX hash, then contact ${TG} with Order ID.</li>
<li>Do not share licenses publicly or resell without written permission.</li>
</ul></div>`,

      terms: LEGAL_WARN_EN + `
<p class="legal-doc-meta">Terms of Service (ToS) · UwU Exclusive Edition · Effective: May 2026</p>
<div class="content-block"><h2>1. Agreement</h2>
<p>These Terms of Service («Terms», «Agreement») govern access to <strong>uwu-rat.vercel.app</strong> and related pages, and any purchase of digital goods or services offered as <strong>UwU Exclusive Edition</strong> («we», «us», «operator», «seller»).</p>
<p>By accessing the site, adding items to cart, sending cryptocurrency, clicking «I Paid», or receiving delivery, you («you», «customer», «user») agree to these Terms and the FAQ. If you disagree, leave the site and do not pay.</p>
<p>We may update Terms at any time. The version on the site at the time of your purchase applies unless law requires otherwise. Continued use after changes constitutes acceptance.</p>
</div>
<div class="content-block"><h2>2. Definitions</h2>
<ul>
<li><strong>Products</strong> — digital software, licenses, configurations, custom work, and related files.</li>
<li><strong>Order</strong> — a checkout identified by Order ID (e.g. ORD-…).</li>
<li><strong>Delivery</strong> — providing access, files, or instructions electronically.</li>
<li><strong>Authorized testing</strong> — security assessment with documented permission from the system owner.</li>
</ul></div>
<div class="content-block"><h2>3. Eligibility</h2>
<ul>
<li>You must be at least <strong>18 years old</strong> (or the age of majority in your jurisdiction).</li>
<li>You represent that you are not located in a jurisdiction where purchase or use is prohibited.</li>
<li>You are not on sanctions lists and are not purchasing on behalf of a prohibited party.</li>
<li>You have read the legal warning and accept <strong>full personal responsibility</strong> for compliance with local law.</li>
</ul></div>
<div class="content-block"><h2>4. Products &amp; licenses</h2>
<ul>
<li>All items are <strong>intangible digital goods</strong>; no physical shipping.</li>
<li>Unless your custom quote states otherwise, a standard purchase grants a <strong>non-exclusive, non-transferable, lifetime license</strong> for the purchased tier to one end user (you).</li>
<li>You may not resell, sublicense, leak, or publicly distribute binaries, panel access, or license keys without our written consent.</li>
<li>We may suspend or revoke access for breach, chargebacks, fraud, or suspected illegal use without refund.</li>
<li>Features described on the site may change; we do not guarantee compatibility with every OS, AV, or third-party service.</li>
</ul></div>
<div class="content-block"><h2>5. Payment</h2>
<ul>
<li>Payment is <strong>cryptocurrency only</strong> via methods shown at checkout.</li>
<li>You must send the <strong>correct asset, network, and amount</strong>. Errors are your risk; recovery is not guaranteed.</li>
<li>Prices are shown in USD for reference; you bear exchange-rate and network-fee risk.</li>
<li>Order confirmation requires our verification (manual and/or automated) within the displayed window (typically 24 hours).</li>
<li>Promotional codes are discretionary; we may modify or revoke them. Misuse of promos voids the discount and may cancel the order.</li>
</ul></div>
<div class="content-block"><h2>6. Delivery</h2>
<ul>
<li>Delivery is made to the <strong>email and/or Telegram</strong> provided at checkout.</li>
<li>Timing depends on payment confirmation, queue, and support workload; <strong>no fixed SLA</strong> is promised.</li>
<li>You must keep contacts accurate and secure. Wrong contacts are your responsibility.</li>
<li>Custom projects follow the written scope in your quote.</li>
</ul></div>
<div class="content-block"><h2>7. Refunds &amp; chargebacks</h2>
<ul>
<li>Pending orders may be cancellable from the Orders interface when available.</li>
<li>Refund requests may be submitted within <strong>14 days</strong> of payment confirmation where the site allows it.</li>
<li>Delivered licenses and completed custom work are generally <strong>non-refundable</strong> except where consumer law mandates otherwise.</li>
<li>Initiating a false chargeback or blockchain dispute after receiving goods may result in permanent ban and referral to fraud prevention.</li>
</ul></div>
<div class="content-block"><h2>8. Acceptable use</h2>
<p>You agree to use products only lawfully and ethically. Without limitation, you must <strong>not</strong>:</p>
<ol>
<li>Access or control systems without explicit authorization;</li>
<li>Deploy malware against individuals, businesses, or governments without legal basis;</li>
<li>Steal credentials, financial data, or personal data for fraud;</li>
<li>Conduct ransomware, extortion, or denial-of-service attacks;</li>
<li>Target hospitals, schools, critical infrastructure, or minors;</li>
<li>Circumvent export controls or sanctions;</li>
<li>Use our brand or support channels to advertise illegal services.</li>
</ol>
<p>You indemnify and hold harmless the operator, its owners, contractors, and affiliates from claims, fines, damages, and legal fees arising from <strong>your</strong> conduct or your customers’ conduct.</p>
</div>
<div class="content-block"><h2>9. Disclaimer of warranties</h2>
<p>Products and the site are provided <strong>«AS IS»</strong> and <strong>«AS AVAILABLE»</strong> without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, non-infringement, uninterrupted uptime, undetectability by security products, or fitness for illegal purposes.</p>
<p>We do not warrant that software will remain undetected, that defects will be fixed, or that the site will be error-free.</p>
</div>
<div class="content-block"><h2>10. Limitation of liability</h2>
<ul>
<li>To the maximum extent permitted by law, we are <strong>not liable</strong> for indirect, incidental, special, consequential, or punitive damages, including lost profits, lost data, business interruption, or reputational harm.</li>
<li>Our total liability for any claim relating to an order is limited to the <strong>amount you paid for that order</strong> in the preceding 90 days.</li>
<li>Some jurisdictions do not allow certain limits; in those cases our liability is limited to the minimum permitted by law.</li>
</ul></div>
<div class="content-block"><h2>11. No legal advice; no encouragement of crime</h2>
<p>We do not encourage or assist illegal hacking. Marketing descriptions are technical in nature. You must obtain your own legal advice before purchase or deployment.</p>
<p>If you use products unlawfully, you do so <strong>against our policies</strong> and without our authorization; we disclaim all responsibility for such use.</p>
</div>
<div class="content-block"><h2>12. Privacy &amp; logging</h2>
<ul>
<li>Order data, IP address, browser/device hints, payment events, and support messages may be logged for fraud prevention, fulfillment, and security.</li>
<li>Cart data may be stored in your browser (localStorage).</li>
<li>We do not sell personal data to third-party marketers.</li>
<li>Administrative notifications (e.g. visits, orders) may be sent to operator Telegram channels configured on the server.</li>
</ul></div>
<div class="content-block"><h2>13. Intellectual property</h2>
<p>Site design, branding «UwU», and product names remain our property or our licensors’. You receive only the license rights explicitly granted per purchase, not ownership of source code unless agreed in writing for custom work.</p>
</div>
<div class="content-block"><h2>14. Termination</h2>
<p>We may block access to the site, refuse orders, or terminate licenses at our discretion for violation of these Terms or risk to our infrastructure or reputation.</p>
</div>
<div class="content-block"><h2>15. Disputes &amp; governing law</h2>
<p>Parties will first attempt good-faith resolution via support (${TG}) with Order ID. If unresolved, disputes are subject to the laws and courts of the operator’s principal place of business, unless mandatory consumer protection in your country requires otherwise.</p>
</div>
<div class="content-block"><h2>16. Severability &amp; entire agreement</h2>
<p>If any clause is invalid, the remainder stays in effect. These Terms plus FAQ constitute the entire agreement for storefront purchases, superseding prior oral statements.</p>
<p><strong>Contact:</strong> ${TG} · Reviews ${REV} · ${HUB}</p>
<p><strong>Last updated:</strong> May 2026</p>
</div>`,

      contact: `
<div class="content-block"><h2>Support</h2><ul>
<li><strong>Orders &amp; payments:</strong> ${TG}</li>
<li><strong>Reviews:</strong> ${REV}</li>
<li><strong>Hub:</strong> ${HUB}</li>
<li>Include <strong>Order ID</strong> (ORD-…) in every payment-related message.</li>
</ul></div>
<div class="content-block"><h2>Before you write</h2><ul>
<li>Check the <strong>Orders</strong> tab and status screen on the site.</li>
<li>Submit <strong>TX hash</strong> and receipt (if any) on the status screen first.</li>
<li>Verification runs in the <strong>24-hour</strong> window after checkout.</li>
</ul></div>`
    },

    ru: {
      faq: LEGAL_WARN_RU + `
<p class="legal-doc-meta">UwU Exclusive Edition · FAQ · Обновлено: май 2026</p>
<div class="content-block"><h2>Общее</h2><ul>
<li><strong>Что такое UwU Exclusive?</strong> — Магазин UwU Rat, Cryptor, Dropper, BotNet, кастом-разработка и донаты. По умолчанию: разовая оплата, лицензия навсегда, если в кастом-квоте не указано иное.</li>
<li><strong>Что такое UwU Rat?</strong> — Флагман: билдер, клиенты, HVNC, стиллер, файловый менеджер, плагины, Ring-0 — как на сайте.</li>
<li><strong>Кто может купить?</strong> — Совершеннолетние, для кого такое ПО законно в их стране. Законность использования определяете только вы.</li>
<li><strong>Поддержка</strong> — Telegram ${TG}. Всегда указывайте <strong>Order ID</strong> (ORD-…).</li>
<li><strong>Каналы</strong> — Отзывы ${REV} · Хаб ${HUB}</li>
</ul></div>
<div class="content-block"><h2>Товары и цены</h2><ul>
<li><strong>UwU Rat (UWU-001)</strong> — $100 · полный стек.</li>
<li><strong>UwU Cryptor (UWU-002)</strong> — $30 · криптор.</li>
<li><strong>UwU Dropper (UWU-003)</strong> — $50 · доставка.</li>
<li><strong>UwU BotNet (UWU-004)</strong> — $250 · пул и задачи.</li>
<li><strong>Custom (UWU-005)</strong> — калькулятор или ручная цена.</li>
<li><strong>Несколько товаров</strong> — одна корзина, одна сумма.</li>
</ul></div>
<div class="content-block"><h2>Промокоды</h2><p>Вводи код в корзине до оплаты (не на донатах). Секретные промо на сайте не публикуются.</p></div>
<div class="content-block"><h2>Оплата</h2><ul>
<li><strong>Только криптовалюта</strong> — BTC, ETH, ETC, BNB, USDT (TRC20/Base), TRX, TON, SOL, CryptoBot где указано.</li>
<li><strong>Точная сумма</strong> — как в чекауте (включая уникальные копейки). Недоплата задерживает подтверждение.</li>
<li><strong>Неверная сеть / монета</strong> — обычно <strong>без возврата</strong>. Читайте предупреждения на экране.</li>
<li><strong>Донаты</strong> — добровольные; товар не выдаётся; возврат как правило невозможен.</li>
</ul></div>
<div class="content-block"><h2>Чекаут, проверка и выдача</h2><ul>
<li><strong>Шаги</strong> — Корзина → контакты → крипта → «Я оплатил» → TX hash и фото чека (опционально).</li>
<li><strong>Проверка</strong> — ручная и/или по блокчейну в окне <strong>24 часа</strong> на экране статуса.</li>
<li><strong>Выдача</strong> — файлы, доступ или ссылки на указанные email/Telegram после подтверждения.</li>
<li><strong>Заказы</strong> — статус, отмена pending, запрос возврата 14 дней где доступно.</li>
</ul></div>
<div class="content-block"><h2>Возвраты и отмена</h2><ul>
<li><strong>До подтверждения</strong> — отмена pending в разделе Заказы.</li>
<li><strong>14 дней</strong> после подтверждения оплаты — запрос возврата; для выданного цифрового товара одобрение не гарантируется.</li>
<li><strong>После выдачи</strong> — продажа окончательна, кроме случаев императивного потребительского права.</li>
<li><strong>Одобренный возврат</strong> — в крипте; комиссия сети может быть вычтена.</li>
</ul></div>
<div class="content-block"><h2>Законы, злоупотребления и ваша ответственность</h2>
<p>Незаконное использование может нарушать (примеры, список не полный):</p>
<ul>
<li><strong>РФ</strong> — ст. 272–274 УК РФ (неправомерный доступ, создание/распространение вредоносных программ), ст. 273 (модификация ПО) и др.</li>
<li><strong>США</strong> — CFAA, мошенничество, законы штатов о компьютерных преступлениях.</li>
<li><strong>ЕС / Великобритания</strong> — законы о несанкционированном доступе, GDPR при обработке персональных данных без основания.</li>
<li><strong>Другие страны</strong> — киберпреступления, мошенничество, перехват связи, нарушение авторских прав.</li>
</ul>
<p><strong>Запрещено:</strong> установка на чужие системы без письменного разрешения; кража данных; ransomware; DDoS; атаки на критическую инфраструктуру; вред несовершеннолетним; любая деятельность, нарушающая применимое право.</p>
<p>Мы можем отказать в обслуживании, отменить заказ или отозвать лицензию при подозрении на мошенничество или незаконную цель.</p>
</div>
<div class="content-block"><h2>Кастом</h2><ul>
<li>Мастер считает цену по опциям; уникальные проекты — ТЗ и ручная цена.</li>
<li>Сроки и возврат для кастома — в согласованной квоте.</li>
</ul></div>
<div class="content-block"><h2>Помощь</h2><ul>
<li>Не подтвердили оплату? — таймер 24ч, TX hash, затем ${TG} с Order ID.</li>
<li>Не публикуйте лицензии и не перепродавайте без письменного согласия.</li>
</ul></div>`,

      terms: LEGAL_WARN_RU + `
<p class="legal-doc-meta">Условия использования (ToS) · UwU Exclusive Edition · Действуют с: май 2026</p>
<div class="content-block"><h2>1. Соглашение</h2>
<p>Настоящие Условия регулируют доступ к сайту <strong>uwu-rat.vercel.app</strong> и покупку цифровых товаров и услуг <strong>UwU Exclusive Edition</strong> («мы», «оператор», «продавец»).</p>
<p>Используя сайт, корзину, отправляя криптовалюту, нажимая «Я оплатил» или получая выдачу, вы («покупатель», «пользователь») принимаете Условия и FAQ. Если не согласны — не оплачивайте.</p>
<p>Условия могут обновляться. Актуальная версия на сайте на момент оплаты применяется, если иное не требует закон.</p>
</div>
<div class="content-block"><h2>2. Определения</h2>
<ul>
<li><strong>Товары</strong> — цифровое ПО, лицензии, конфигурации, кастом-работы.</li>
<li><strong>Заказ</strong> — оформление с Order ID (ORD-…).</li>
<li><strong>Выдача</strong> — передача доступа, файлов или инструкций электронно.</li>
<li><strong>Авторизованное тестирование</strong> — пентест с документированным разрешением владельца системы.</li>
</ul></div>
<div class="content-block"><h2>3. Кто может покупать</h2>
<ul>
<li>Вам должно быть <strong>не менее 18 лет</strong> (или возраст совершеннолетия в вашей стране).</li>
<li>Вы подтверждаете, что покупка и использование не запрещены в вашей юрисдикции.</li>
<li>Вы не в санкционных списках и не действуете за запрещённое лицо.</li>
<li>Вы принимаете <strong>полную личную ответственность</strong> за соблюдение законов.</li>
</ul></div>
<div class="content-block"><h2>4. Товары и лицензии</h2>
<ul>
<li>Все товары — <strong>цифровые</strong>, физическая доставка не производится.</li>
<li>Стандартная покупка — <strong>неисключительная, непередаваемая лицензия навсегда</strong> одному конечному пользователю, если в кастом-квоте не указано иное.</li>
<li>Запрещена перепродажа, сублицензия, слив билдов, ключей или доступа к панели без нашего письменного согласия.</li>
<li>Доступ могут приостановить или отозвать при нарушении, чарджбэке, мошенничестве или подозрении на незаконное использование без возврата.</li>
<li>Функции на сайте могут меняться; совместимость со всеми ОС и AV не гарантируется.</li>
</ul></div>
<div class="content-block"><h2>5. Оплата</h2>
<ul>
<li>Оплата <strong>только криптовалютой</strong> способами из чекаута.</li>
<li>Вы обязаны отправить <strong>верную монету, сеть и сумму</strong>. Ошибки — ваш риск; возврат не гарантируется.</li>
<li>Цены в USD для ориентира; курсовые и сетевые комиссии — на вас.</li>
<li>Подтверждение — после нашей проверки (обычно в течение 24 часов на экране статуса).</li>
<li>Промокоды могут быть изменены или отозваны; злоупотребление отменяет скидку и заказ.</li>
</ul></div>
<div class="content-block"><h2>6. Выдача</h2>
<ul>
<li>Выдача на <strong>email и/или Telegram</strong> из чекаута.</li>
<li>Срок зависит от очереди и нагрузки; <strong>фиксированный SLA не обещается</strong>.</li>
<li>Актуальность и безопасность контактов — ваша ответственность.</li>
</ul></div>
<div class="content-block"><h2>7. Возвраты</h2>
<ul>
<li>Pending-заказы можно отменить в интерфейсе, где доступно.</li>
<li>Запрос возврата — в течение <strong>14 дней</strong> после подтверждения оплаты, где сайт позволяет.</li>
<li>Выданные лицензии и завершённый кастом — <strong>как правило без возврата</strong>, кроме императивных норм закона.</li>
<li>Ложный чарджбэк после получения товара — бан и меры против мошенничества.</li>
</ul></div>
<div class="content-block"><h2>8. Допустимое использование</h2>
<p>Запрещено без ограничения:</p>
<ol>
<li>Доступ к системам без явного разрешения;</li>
<li>Вредоносная деятельность без правовых оснований;</li>
<li>Кража учётных данных и мошенничество;</li>
<li>Ransomware, вымогательство, DDoS;</li>
<li>Атаки на критическую инфраструктуру и несовершеннолетних;</li>
<li>Обход санкций;</li>
<li>Реклама незаконных услуг от нашего имени.</li>
</ol>
<p>Вы обязуетесь возместить оператору, владельцам и партнёрам убытки, штрафы и расходы на юристов, возникшие из‑за <strong>ваших</strong> действий.</p>
</div>
<div class="content-block"><h2>9. Отказ от гарантий</h2>
<p>Товары и сайт предоставляются <strong>«как есть»</strong> без гарантий работоспособности, бесперебойности, необнаружимости AV, пригодности для незаконных целей и т.д.</p>
</div>
<div class="content-block"><h2>10. Ограничение ответственности</h2>
<ul>
<li>Мы <strong>не отвечаем</strong> за косвенный ущерб, упущенную выгоду, потерю данных, простой бизнеса.</li>
<li>Совокупная ответственность по заказу ограничена <strong>суммой оплаты по этому заказу</strong> за последние 90 дней.</li>
<li>Где закон запрещает такие ограничения — применяется минимум по закону.</li>
</ul></div>
<div class="content-block"><h2>11. Нет юридической консультации</h2>
<p>Мы не поощряем незаконный взлом. Описания носят технический характер. Перед покупкой и развёртыванием получите консультацию юриста в своей стране.</p>
<p>Незаконное использование — <strong>вне наших правил</strong>; за него отвечаете только вы.</p>
</div>
<div class="content-block"><h2>12. Данные и логи</h2>
<ul>
<li>Могут логироваться заказы, IP, браузер, события оплаты, обращения в поддержку.</li>
<li>Корзина может храниться в localStorage браузера.</li>
<li>Мы не продаём персональные данные маркетологам.</li>
<li>Уведомления оператору (визиты, заказы) могут уходить в настроенные Telegram-каналы.</li>
</ul></div>
<div class="content-block"><h2>13. Интеллектуальная собственность</h2>
<p>Дизайн сайта, бренд «UwU» и названия продуктов — наша собственность или лицензиаров. Исходный код кастома передаётся только если это прописано в квоте.</p>
</div>
<div class="content-block"><h2>14. Прекращение доступа</h2>
<p>Мы можем заблокировать сайт, отказать в заказе или отозвать лицензию при нарушении Условий или риске для инфраструктуры и репутации.</p>
</div>
<div class="content-block"><h2>15. Споры</h2>
<p>Сначала — добросовестное решение через поддержку (${TG}) с Order ID. Иначе — суды и право по месту регистрации оператора, если императивное право потребителя в вашей стране не требует иного.</p>
</div>
<div class="content-block"><h2>16. Заключительные положения</h2>
<p>Недействительность отдельного пункта не отменяет остальные. Условия + FAQ — полное соглашение по покупкам в магазине.</p>
<p><strong>Контакты:</strong> ${TG} · ${REV} · ${HUB}</p>
<p><strong>Обновлено:</strong> май 2026</p>
</div>`,

      contact: `
<div class="content-block"><h2>Поддержка</h2><ul>
<li><strong>Заказы и оплата:</strong> ${TG}</li>
<li><strong>Отзывы:</strong> ${REV}</li>
<li><strong>Хаб:</strong> ${HUB}</li>
<li>Указывайте <strong>Order ID</strong> (ORD-…) в каждом сообщении об оплате.</li>
</ul></div>
<div class="content-block"><h2>Перед обращением</h2><ul>
<li>Проверьте вкладку <strong>Заказы</strong> и экран статуса.</li>
<li>Сначала отправьте <strong>TX hash</strong> и чек (если есть).</li>
<li>Проверка — в окне <strong>24 часа</strong> после чекаута.</li>
</ul></div>`
    }
  };

  function renderLegalPages(lang) {
    const L = PAGES[lang] || PAGES.en;
    const faq = document.getElementById('faqLegal');
    const contact = document.getElementById('contactLegal');
    const terms = document.getElementById('termsLegal');
    if (faq) faq.innerHTML = L.faq;
    if (contact) contact.innerHTML = L.contact;
    if (terms) terms.innerHTML = L.terms;
  }

  global.UwuPagesI18n = { renderLegalPages, PAGES };
})(window);
