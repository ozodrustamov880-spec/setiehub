import { Router, Response } from 'express';
import { db } from '../db.js';
import { requireAuth, AuthRequest, ADMIN_ALLOWED_EMAIL } from '../auth.js';

const router = Router();

// GET user profile
router.get('/:id', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const data = db.read();
    const user = data.profiles.find((p) => p.id === id);

    if (!user) {
      res.status(404).json({ success: false, error: 'Foydalanuvchi topilmadi.' });
      return;
    }

    const { password_hash, ...safe } = user;
    res.json({ success: true, user: safe });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
