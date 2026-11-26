import { Router, Response } from 'express';
import { db } from '../db.js';
import { requireAuth, AuthRequest, ADMIN_ALLOWED_EMAIL } from '../auth.js';

const router = Router();

// GET transactions history
router.get('/', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const user = req.user!;
    const isSuperAdmin = user.role === 'admin' && user.email.toLowerCase() === ADMIN_ALLOWED_EMAIL;
    const data = db.read();

    let txs = [...data.transactions];
    if (!isSuperAdmin) {
      txs = txs.filter((t) => t.user_id === user.id);
    }

    txs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    res.json({ success: true, count: txs.length, transactions: txs });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
