import { cors, preflight } from '../../api/_lib/cors.js';
import { getOrder } from '../../api/_lib/store.js';

export default async function handler(req, res) {
  cors(res);
  if (preflight(req, res)) return;
  const id = req.query?.orderId || req.query?.id;
  if (!id) return res.status(400).json({ error: 'orderId' });
  const order = await getOrder(id);
  if (!order) return res.status(404).json({ error: 'not_found' });
  return res.status(200).json({
    orderId: order.orderId,
    status: order.status,
    adminMessage: order.adminMessage || null,
    reviewSubmitted: !!order.reviewSubmitted,
    exactTotal: order.exactTotal,
    total: order.total
  });
}
