import { Router, Response } from 'express';
import { db, Complaint } from '../db.js';
import { requireAuth, requireAdmin, AuthRequest } from '../auth.js';
import crypto from 'crypto';

const router = Router();

// Apply admin guard to all routes here
router.use(requireAuth, requireAdmin);

// 1. Admin System Stats
router.get('/stats', (req: AuthRequest, res: Response): void => {
  try {
    const data = db.read();

    const totalUsers = data.profiles.length;
    const developersCount = data.profiles.filter((p) => p.role === 'developer').length;
    const clientsCount = data.profiles.filter((p) => p.role === 'client').length;

    const totalProjects = data.projects.length;
    const approvedProjects = data.projects.filter((p) => p.status === 'APPROVED').length;
    const pendingProjects = data.projects.filter((p) => p.status === 'PENDING').length;

    const totalOrders = data.orders.length;
    const paidOrders = data.orders.filter((o) => o.payment_status === 'PAID');
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
    const totalCommission = paidOrders.reduce((sum, o) => sum + o.commission_amount, 0);
    const developerEarnings = paidOrders.reduce((sum, o) => sum + o.developer_amount, 0);

    const pendingPayouts = data.payouts.filter((p) => p.status === 'PENDING');
    const pendingPayoutAmount = pendingPayouts.reduce((sum, p) => sum + p.amount, 0);

    const openComplaints = data.complaints.filter((c) => c.status === 'OPEN').length;

    res.json({
      success: true,
      stats: {
        totalUsers,
        developersCount,
        clientsCount,
        totalProjects,
        approvedProjects,
        pendingProjects,
        totalOrders,
        paidOrdersCount: paidOrders.length,
        totalRevenue,
        totalCommission,
        developerEarnings,
        pendingPayoutsCount: pendingPayouts.length,
        pendingPayoutAmount,
        openComplaints
      }
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// 2. Manage Users (List, Change Role, Ban/Unban)
router.get('/users', (req: AuthRequest, res: Response): void => {
  try {
    const data = db.read();
    const safeUsers = data.profiles.map((p) => {
      const { password_hash, ...safe } = p;
      return safe;
    });

    res.json({ success: true, count: safeUsers.length, users: safeUsers });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

router.patch('/users/:id/role', (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['admin', 'developer', 'client'].includes(role)) {
      res.status(400).json({ success: false, error: 'Noto\'g\'ri rol tanlandi.' });
      return;
    }

    let updated: any;
    db.write((draft) => {
      const u = draft.profiles.find((p) => p.id === id);
      if (u) {
        u.role = role;
        u.updated_at = new Date().toISOString();
        updated = u;
      }
    });

    if (!updated) {
      res.status(404).json({ success: false, error: 'Foydalanuvchi topilmadi.' });
      return;
    }

    const { password_hash, ...safe } = updated;
    res.json({ success: true, message: 'Foydalanuvchi roli yangilandi.', user: safe });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

router.patch('/users/:id/status', (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    let updated: any;
    db.write((draft) => {
      const u = draft.profiles.find((p) => p.id === id);
      if (u) {
        u.is_active = Boolean(is_active);
        u.updated_at = new Date().toISOString();
        updated = u;
      }
    });

    if (!updated) {
      res.status(404).json({ success: false, error: 'Foydalanuvchi topilmadi.' });
      return;
    }

    const { password_hash, ...safe } = updated;
    res.json({
      success: true,
      message: updated.is_active ? 'Foydalanuvchi blokdan chiqarildi.' : 'Foydalanuvchi bloklandi.',
      user: safe
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// 3. Project Moderation (All projects, Approve / Reject)
router.get('/projects', (req: AuthRequest, res: Response): void => {
  try {
    const data = db.read();
    res.json({ success: true, count: data.projects.length, projects: data.projects });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

router.patch('/projects/:id/status', (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const { status, rejection_reason } = req.body;

    if (!['APPROVED', 'REJECTED', 'PENDING'].includes(status)) {
      res.status(400).json({ success: false, error: 'Noto\'g\'ri loyiha holati.' });
      return;
    }

    let updatedProj: any;
    db.write((draft) => {
      const p = draft.projects.find((item) => item.id === id || item.slug === id);
      if (p) {
        p.status = status;
        if (rejection_reason) p.rejection_reason = rejection_reason;
        p.updated_at = new Date().toISOString();
        updatedProj = p;

        // Notify developer
        draft.notifications.unshift({
          id: `notif-${crypto.randomUUID().slice(0, 8)}`,
          user_id: p.developer_id,
          title: `Loyiha moderatsiyasi: ${status === 'APPROVED' ? 'Tasdiqlandi! 🎉' : 'Rad etildi'}`,
          message:
            status === 'APPROVED'
              ? `"${p.title}" loyihangiz ma'muriyat tomonidan tasdiqlandi va sotuvga chiqarildi.`
              : `"${p.title}" loyihangiz rad etildi: ${rejection_reason || 'Talablarga mos kelmadi.'}`,
          type: 'SYSTEM',
          reference_id: p.id,
          is_read: false,
          created_at: new Date().toISOString()
        });
      }
    });

    if (!updatedProj) {
      res.status(404).json({ success: false, error: 'Loyiha topilmadi.' });
      return;
    }

    res.json({ success: true, message: 'Loyiha holati yangilandi.', project: updatedProj });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// 4. Payout Approvals
router.get('/payouts', (req: AuthRequest, res: Response): void => {
  try {
    const data = db.read();
    res.json({ success: true, count: data.payouts.length, payouts: data.payouts });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

router.post('/payouts/:id/approve', (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const { admin_notes } = req.body;

    let payoutItem: any;
    db.write((draft) => {
      const p = draft.payouts.find((item) => item.id === id);
      if (p) {
        p.status = 'APPROVED';
        p.admin_notes = admin_notes || 'Tasdiqlandi va to\'lov jo\'natildi';
        p.processed_at = new Date().toISOString();
        payoutItem = p;

        // Update developer total withdrawn
        const bal = draft.developer_balances.find((b) => b.developer_id === p.developer_id);
        if (bal) {
          bal.total_withdrawn += p.amount;
          bal.updated_at = new Date().toISOString();
        }

        // Add payout transaction
        draft.transactions.unshift({
          id: `tx-${crypto.randomUUID().slice(0, 8)}`,
          user_id: p.developer_id,
          type: 'DEVELOPER_PAYOUT',
          amount: p.amount,
          direction: 'OUT',
          status: 'COMPLETED',
          description: `Karta ${p.card_number} ga pul yechildi`,
          created_at: new Date().toISOString()
        });

        // Notify developer
        draft.notifications.unshift({
          id: `notif-${crypto.randomUUID().slice(0, 8)}`,
          user_id: p.developer_id,
          title: 'Pul o\'tkazmasi tasdiqlandi! 💳',
          message: `${p.amount.toLocaleString()} so'm mablag' kartangizga (${p.card_number}) o'tkazib berildi.`,
          type: 'PAYMENT',
          reference_id: p.id,
          is_read: false,
          created_at: new Date().toISOString()
        });
      }
    });

    if (!payoutItem) {
      res.status(404).json({ success: false, error: 'To\'lov so\'rovi topilmadi.' });
      return;
    }

    res.json({ success: true, message: 'Pul o\'tkazmasi muvaffaqiyatli tasdiqlandi.', payout: payoutItem });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// 5. Complaints Management
router.get('/complaints', (req: AuthRequest, res: Response): void => {
  try {
    const data = db.read();
    res.json({ success: true, count: data.complaints.length, complaints: data.complaints });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

router.patch('/complaints/:id/resolve', (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const { status = 'RESOLVED', admin_response } = req.body;

    let comp: Complaint | undefined;
    db.write((draft) => {
      const c = draft.complaints.find((item) => item.id === id);
      if (c) {
        c.status = status;
        c.admin_response = admin_response;
        c.resolved_at = new Date().toISOString();
        comp = c;
      }
    });

    if (!comp) {
      res.status(404).json({ success: false, error: 'Shikoyat topilmadi.' });
      return;
    }

    res.json({ success: true, message: 'Shikoyat ko\'rib chiqildi.', complaint: comp });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
