import { Router, Response } from 'express';
import { db } from '../db.js';
import { requireAuth, requireAdmin } from '../auth.js';

const router = Router();

// GET platform settings (Public)
router.get('/', (req, res: Response): void => {
  try {
    const data = db.read();
    res.json({
      success: true,
      settings: data.settings
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// PUT update platform settings (Admin only)
router.put('/', requireAuth, requireAdmin, (req, res: Response): void => {
  try {
    const {
      commission_type,
      commission_amount,
      platform_card,
      platform_holder,
      platform_bank,
      support_phone,
      support_telegram,
      payout_min_limit
    } = req.body;

    let updated: any;

    db.write((draft) => {
      if (commission_type) draft.settings.commission_type = commission_type;
      if (commission_amount !== undefined) draft.settings.commission_amount = Number(commission_amount);
      if (platform_card) draft.settings.platform_card = platform_card;
      if (platform_holder) draft.settings.platform_holder = platform_holder;
      if (platform_bank) draft.settings.platform_bank = platform_bank;
      if (support_phone) draft.settings.support_phone = support_phone;
      if (support_telegram) draft.settings.support_telegram = support_telegram;
      if (payout_min_limit !== undefined) draft.settings.payout_min_limit = Number(payout_min_limit);
      draft.settings.updated_at = new Date().toISOString();

      updated = draft.settings;
    });

    res.json({
      success: true,
      message: 'Platforma sozlamalari yangilandi.',
      settings: updated
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
