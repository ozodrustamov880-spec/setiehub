import { Router, Response } from 'express';
import { db } from '../db.js';
import { requireAuth, AuthRequest } from '../auth.js';

const router = Router();

// GET user notifications
router.get('/', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const user = req.user!;
    const data = db.read();
    const userNotifs = data.notifications
      .filter((n) => n.user_id === user.id)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    const unreadCount = userNotifs.filter((n) => !n.is_read).length;

    res.json({
      success: true,
      count: userNotifs.length,
      unread_count: unreadCount,
      notifications: userNotifs
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// PATCH mark single notification as read
router.patch('/:id/read', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const user = req.user!;

    db.write((draft) => {
      const notif = draft.notifications.find((n) => n.id === id && n.user_id === user.id);
      if (notif) {
        notif.is_read = true;
      }
    });

    res.json({ success: true, message: 'Bildirishnoma o\'qildi deb belgilandi.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// PATCH mark all notifications as read
router.patch('/read-all', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const user = req.user!;

    db.write((draft) => {
      draft.notifications.forEach((n) => {
        if (n.user_id === user.id) {
          n.is_read = true;
        }
      });
    });

    res.json({ success: true, message: 'Barcha bildirishnomalar o\'qildi.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
