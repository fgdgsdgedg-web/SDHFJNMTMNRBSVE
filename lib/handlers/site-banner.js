import { cors, preflight } from '../../api/_lib/cors.js';
import {
  getSiteBanner,
  getSitePromoAd,
  getIpMessage,
  isPromoAdActive,
  getBanInfo
} from '../../api/_lib/store.js';

function pickLang(b, lang) {
  const ru = b.ru || b.en || '';
  const en = b.en || b.ru || '';
  return lang === 'ru' ? ru : en;
}

export default async function handler(req, res) {
  cors(res);
  if (preflight(req, res)) return;
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' });

  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || '';
  const fp = req.headers['x-uwu-fp'] || '';
  const device = req.headers['x-uwu-device'] || '';
  const browser = req.headers['x-uwu-browser'] || '';
  const lang = (req.query?.lang === 'ru' ? 'ru' : 'en');
  const [banner, promoAd, ipMsg, banInfo] = await Promise.all([
    getSiteBanner(),
    getSitePromoAd(),
    getIpMessage(ip),
    getBanInfo(ip, fp, device, browser)
  ]);

  if (banInfo.banned) {
    return res.status(403).json({ banned: true, reason: banInfo.reason || '' });
  }

  if (ipMsg?.enabled && (ipMsg.ru || ipMsg.en)) {
    return res.status(200).json({
      enabled: true,
      en: ipMsg.en || ipMsg.ru || '',
      ru: ipMsg.ru || ipMsg.en || '',
      link: banner.link || 'https://t.me/uwuratbot',
      personal: true,
      maintenance: null,
      promoAd: null,
      strip: null
    });
  }

  const maintenance =
    banner.enabled && (banner.ru || banner.en || banner.image)
      ? {
          type: 'maintenance',
          enabled: true,
          blocking: banner.blocking !== false,
          dismissible: !!banner.dismissible,
          mode: banner.mode || 'modal',
          ru: banner.ru || '',
          en: banner.en || '',
          text: pickLang(banner, lang),
          link: banner.link || 'https://t.me/uwuratbot',
          image: banner.image || ''
        }
      : null;

  const promo =
    isPromoAdActive(promoAd)
      ? {
          type: 'promo',
          id: promoAd.id || 'promo',
          enabled: true,
          blocking: true,
          dismissible: promoAd.dismissible !== false,
          showEveryVisit: promoAd.showEveryVisit !== false,
          ru: promoAd.ru || '',
          en: promoAd.en || '',
          titleRu: promoAd.titleRu || '',
          titleEn: promoAd.titleEn || '',
          text: pickLang(promoAd, lang),
          title: lang === 'ru' ? (promoAd.titleRu || promoAd.titleEn || '') : (promoAd.titleEn || promoAd.titleRu || ''),
          link: promoAd.link || '',
          image: promoAd.image || '',
          expiresAt: promoAd.expiresAt || ''
        }
      : null;

  const stripMode = banner.enabled && banner.mode === 'strip';
  const strip = stripMode && (banner.ru || banner.en)
    ? {
        enabled: true,
        ru: banner.ru || '',
        en: banner.en || '',
        link: banner.link || 'https://t.me/uwuratbot',
        personal: false
      }
    : null;

  return res.status(200).json({
    enabled: !!(maintenance || promo || strip),
    maintenance,
    promoAd: promo,
    strip,
    personal: false,
    en: banner.en || '',
    ru: banner.ru || '',
    link: banner.link || 'https://t.me/uwuratbot'
  });
}
