import { Router, Response } from 'express';
import { db, Payout } from '../db.js';
import { requireAuth, AuthRequest, ADMIN_ALLOWED_EMAIL } from '../auth.js';
import crypto from 'crypto';

const router = Router();

// GET all developers
router.get('/', (req, res: Response): void => {
  try {
    const data = db.read();
    const developers = data.profiles
      .filter((p) => p.role === 'developer' && p.is_active)
      .map((p) => {
        const { password_hash, ...safe } = p;
        const projectCount = data.projects.filter(
          (proj) => proj.developer_id === p.id && proj.status === 'APPROVED'
        ).length;
        return {
          ...safe,
          project_count: projectCount
        };
      });

    res.json({ success: true, count: developers.length, developers });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// GET single developer
router.get('/:id', (req, res: Response): void => {
  try {
    const { id } = req.params;
    const data = db.read();
    const dev = data.profiles.find((p) => p.id === id && p.role === 'developer');

    if (!dev) {
      res.status(404).json({ success: false, error: 'Dasturchi topilmadi.' });
      return;
    }

    const projects = data.projects.filter(
      (p) => p.developer_id === dev.id && p.status === 'APPROVED'
    );
    const { password_hash, ...safe } = dev;

    res.json({
      success: true,
      developer: safe,
      projects
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// GET developer balance (developer or admin)
router.get('/:id/balance', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const user = req.user!;
    const isSuperAdmin = user.role === 'admin' && user.email.toLowerCase() === ADMIN_ALLOWED_EMAIL;

    if (user.id !== id && !isSuperAdmin) {
      res.status(403).json({ success: false, error: 'Balansni ko\'rish huquqi yo\'q.' });
      return;
    }

    const data = db.read();
    let balance = data.developer_balances.find((b) => b.developer_id === id);

    if (!balance) {
      balance = {
        developer_id: id,
        available_balance: 0,
        pending_balance: 0,
        total_withdrawn: 0,
        updated_at: new Date().toISOString()
      };
    }

    const myPayouts = data.payouts.filter((p) => p.developer_id === id);

    res.json({
      success: true,
      balance,
      payouts: myPayouts
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// POST payout request
router.post('/payout-request', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const user = req.user!;
    if (user.role !== 'developer') {
      res.status(403).json({ success: false, error: 'Faqat dasturchilar pul yechish so\'rovini yubora oladi.' });
      return;
    }

    const { amount, card_number, card_holder } = req.body;
    const numAmount = Number(amount);

    if (!numAmount || numAmount <= 0 || !card_number || !card_holder) {
      res.status(400).json({ success: false, error: 'Summa, karta raqami va karta egasi kiritilishi shart.' });
      return;
    }

    const data = db.read();
    const minLimit = data.settings.payout_min_limit || 100000;
    if (numAmount < minLimit) {
      res.status(400).json({
        success: false,
        error: `Minimal yechish summasi: ${minLimit.toLocaleString()} so'm.`
      });
      return;
    }

    let devBal = data.developer_balances.find((b) => b.developer_id === user.id);
    if (!devBal || devBal.available_balance < numAmount) {
      res.status(400).json({
        success: false,
        error: `Balansda yetarli mablag' mavjud emas. Mavjud: ${(devBal?.available_balance || 0).toLocaleString()} so'm.`
      });
      return;
    }

    const newPayout: Payout = {
      id: `payo-${crypto.randomUUID().slice(0, 8)}`,
      developer_id: user.id,
      developer_name: user.full_name,
      amount: numAmount,
      card_number,
      card_holder,
      status: 'PENDING',
      created_at: new Date().toISOString()
    };

    db.write((draft) => {
      const b = draft.developer_balances.find((item) => item.developer_id === user.id);
      if (b) {
        b.available_balance -= numAmount;
        b.payout_card_number = card_number;
        b.payout_card_holder = card_holder;
        b.updated_at = new Date().toISOString();
      }
      draft.payouts.unshift(newPayout);

      // Notify admin
      draft.notifications.unshift({
        id: `notif-${crypto.randomUUID().slice(0, 8)}`,
        user_id: '00000000-0000-0000-0000-000000000001',
        title: 'Yangi pul yechish so\'rovi',
        message: `${user.full_name} ${numAmount.toLocaleString()} so'm yechib olish so'rovini yubordi (${card_number}).`,
        type: 'PAYMENT',
        reference_id: newPayout.id,
        is_read: false,
        created_at: new Date().toISOString()
      });
    });

    res.status(201).json({
      success: true,
      message: 'Pul yechish so\'rovi qabul qilindi va ma\'muriyatga yuborildi.',
      payout: newPayout
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
