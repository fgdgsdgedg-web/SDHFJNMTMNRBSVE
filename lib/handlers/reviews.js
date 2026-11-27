import { cors, preflight } from '../../api/_lib/cors.js';
import { listReviews, saveReview, getOrder, updateOrder } from '../../api/_lib/store.js';

function readBody(req) {
  if (typeof req.body === 'string') return req.body;
  return JSON.stringify(req.body || {});
}

export default async function handler(req, res) {
  cors(res);
  if (preflight(req, res)) return;

  if (req.method === 'GET') {
    const reviews = await listReviews(60);
    return res.status(200).json({ ok: true, reviews });
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  let data;
  try { data = JSON.parse(readBody(req)); } catch { return res.status(400).json({ error: 'json' }); }

  const orderId = String(data.orderId || '').trim();
  const stars = parseInt(data.stars, 10) || 5;
  const text = String(data.text || '').trim();
  const nick = String(data.nick || '').trim();
  const image = String(data.image || '').slice(0, 520000);

  if (!orderId) return res.status(400).json({ error: 'orderId' });
  if (!text || text.length < 3) return res.status(400).json({ error: 'text' });

  const order = await getOrder(orderId);
  if (!order) return res.status(404).json({ error: 'not_found' });
  if (order.status !== 'confirmed') return res.status(403).json({ error: 'not_confirmed' });
  if (order.reviewSubmitted) return res.status(400).json({ error: 'already_reviewed' });

  const productId = (order.items && order.items[0]?.productId) || 'UWU-001';
  const review = await saveReview({
    productId,
    nick,
    stars,
    text,
    image,
    orderId,
    source: 'user'
  });
  await updateOrder(orderId, { reviewSubmitted: true, reviewId: review.id });

  return res.status(200).json({ ok: true, review });
}
