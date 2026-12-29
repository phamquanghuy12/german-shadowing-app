import express from 'express';
const router = express.Router();
const transfers = new Map();
const ttl = 300000;
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (process.env.VERCEL) return res.sendStatus(503);
  if (!/^[a-f0-9]{64}$/.test(req.get('X-Transfer') || '')) return res.sendStatus(400);
  next();
});
router.post('/', express.raw({ type: 'application/octet-stream', limit: '1mb' }), (req, res) => {
  if (!Buffer.isBuffer(req.body) || req.body.length < 29) return res.sendStatus(400);
  const id = req.get('X-Transfer');
  if (transfers.has(id)) return res.sendStatus(409);
  if (transfers.size >= 24) return res.sendStatus(429);
  const timer = setTimeout(() => transfers.delete(id), ttl);
  timer.unref();
  transfers.set(id, { timer, data: req.body });
  res.sendStatus(201);
});
router.get('/', (req, res) => {
  const id = req.get('X-Transfer'),
    item = transfers.get(id);
  if (!item) return res.sendStatus(404);
  clearTimeout(item.timer);
  transfers.delete(id);
  res.type('application/octet-stream').send(item.data);
});
export default router;
