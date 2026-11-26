import { Router, Response } from 'express';
import { db, Message } from '../db.js';
import { requireAuth, AuthRequest } from '../auth.js';
import crypto from 'crypto';

const router = Router();

// GET messages (by order_id or conversation participants)
router.get('/', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const user = req.user!;
    const { order_id, recipient_id } = req.query;
    const data = db.read();

    let messages = data.messages.filter((m) => {
      if (order_id && typeof order_id === 'string') {
        return m.order_id === order_id;
      }
      if (recipient_id && typeof recipient_id === 'string') {
        return (
          (m.sender_id === user.id && m.recipient_id === recipient_id) ||
          (m.sender_id === recipient_id && m.recipient_id === user.id)
        );
      }
      return m.sender_id === user.id || m.recipient_id === user.id;
    });

    // Sort chronologically
    messages.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    res.json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// POST send message
router.post('/', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const user = req.user!;
    const { recipient_id, order_id, message, attachment_url } = req.body;

    if (!recipient_id || !message || !message.trim()) {
      res.status(400).json({
        success: false,
        error: 'Qabul qiluvchi (recipient_id) va xabar matni to\'ldirilishi shart.'
      });
      return;
    }

    const data = db.read();
    const recipient = data.profiles.find((p) => p.id === recipient_id);

    if (!recipient) {
      res.status(404).json({ success: false, error: 'Xabar qabul qiluvchi shaxs topilmadi.' });
      return;
    }

    const newMsg: Message = {
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      order_id: order_id || undefined,
      sender_id: user.id,
      sender_name: user.full_name,
      sender_role: user.role,
      recipient_id,
      message: message.trim(),
      attachment_url: attachment_url || undefined,
      is_read: false,
      created_at: new Date().toISOString()
    };

    db.write((draft) => {
      draft.messages.push(newMsg);

      // Trigger notification to recipient
      draft.notifications.unshift({
        id: `notif-${crypto.randomUUID().slice(0, 8)}`,
        user_id: recipient_id,
        title: `Yangi xabar: ${user.full_name}`,
        message: message.trim().slice(0, 80) + (message.length > 80 ? '...' : ''),
        type: 'CHAT',
        reference_id: newMsg.id,
        is_read: false,
        created_at: new Date().toISOString()
      });
    });

    res.status(201).json({
      success: true,
      message: newMsg
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// PATCH mark message or thread as read
router.patch('/:id/read', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const user = req.user!;

    db.write((draft) => {
      const msg = draft.messages.find((m) => m.id === id);
      if (msg && msg.recipient_id === user.id) {
        msg.is_read = true;
      }
    });

    res.json({ success: true, message: 'Xabar o\'qildi deb belgilandi.' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
