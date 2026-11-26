import { Router, Response } from 'express';
import { db, Order } from '../db.js';
import { requireAuth, AuthRequest, ADMIN_ALLOWED_EMAIL } from '../auth.js';
import crypto from 'crypto';

const router = Router();

// Helper to compute commission
function computeCommission(total: number, settings = db.read().settings): number {
  if (settings.commission_type === 'percentage') {
    return Math.round((total * settings.commission_amount) / 100);
  }
  return Number(settings.commission_amount) || 10000;
}

// GET orders
router.get('/', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const user = req.user!;
    const { status, role } = req.query;
    const data = db.read();
    let orders = [...data.orders];

    const isSuperAdmin = user.role === 'admin' && user.email.toLowerCase() === ADMIN_ALLOWED_EMAIL;

    if (!isSuperAdmin) {
      if (user.role === 'developer') {
        orders = orders.filter((o) => o.developer_id === user.id);
      } else {
        orders = orders.filter((o) => o.customer_id === user.id);
      }
    } else if (role === 'developer') {
      orders = orders.filter((o) => o.developer_id === user.id);
    }

    if (status && typeof status === 'string') {
      orders = orders.filter((o) => o.status === status);
    }

    // Sort newest first
    orders.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    res.json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// GET order by ID
router.get('/:id', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const user = req.user!;
    const data = db.read();
    const order = data.orders.find((o) => o.id === id || o.order_number === id);

    if (!order) {
      res.status(404).json({ success: false, error: 'Buyurtma topilmadi.' });
      return;
    }

    const isSuperAdmin = user.role === 'admin' && user.email.toLowerCase() === ADMIN_ALLOWED_EMAIL;
    if (order.customer_id !== user.id && order.developer_id !== user.id && !isSuperAdmin) {
      res.status(403).json({ success: false, error: 'Ushbu buyurtmani ko\'rish uchun ruxsat yo\'q.' });
      return;
    }

    res.json({ success: true, order });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// POST create order
router.post('/', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const user = req.user!;
    const {
      site_id,
      payment_method = 'click',
      domain_name,
      domain_price = 120000,
      extras_price = 0,
      customer_note = ''
    } = req.body;

    if (!site_id) {
      res.status(400).json({ success: false, error: 'Loyiha ID (site_id) kiritilishi shart.' });
      return;
    }

    const data = db.read();
    const project = data.projects.find((p) => p.id === site_id || p.slug === site_id);

    if (!project) {
      res.status(404).json({ success: false, error: 'Tanlangan veb-sayt loyihasi topilmadi.' });
      return;
    }

    const base_price = project.price;
    const domPrice = domain_name ? Number(domain_price) : 0;
    const extPrice = Number(extras_price) || 0;
    const total = base_price + domPrice + extPrice;

    const commission_amount = computeCommission(total, data.settings);
    const developer_amount = Math.max(0, total - commission_amount);

    const orderNumber = `SH-${Math.floor(1000 + Math.random() * 9000)}`;
    const orderId = `ord-${crypto.randomUUID().slice(0, 8)}`;

    const newOrder: Order = {
      id: orderId,
      order_number: orderNumber,
      customer_id: user.id,
      customer_name: user.full_name,
      developer_id: project.developer_id,
      developer_name: project.developer_name,
      site_id: project.id,
      site_title: project.title,
      base_price,
      extras_price: extPrice,
      domain_price: domPrice,
      total,
      commission_amount,
      developer_amount,
      status: 'PENDING',
      payment_method: payment_method as any,
      payment_status: 'PENDING',
      domain_name: domain_name || '',
      domain_status: domain_name ? 'PENDING' : undefined,
      domain_registrar: 'UZINFOCOM',
      is_paid_out: false,
      customer_note,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    db.write((draft) => {
      draft.orders.unshift(newOrder);

      // Notification for Developer
      draft.notifications.unshift({
        id: `notif-${crypto.randomUUID().slice(0, 8)}`,
        user_id: project.developer_id,
        title: 'Yangi buyurtma qabul qilindi!',
        message: `${user.full_name} sizning "${project.title}" loyihangizga buyurtma berdi (${orderNumber}). Summa: ${total.toLocaleString()} so'm.`,
        type: 'ORDER',
        reference_id: newOrder.id,
        is_read: false,
        created_at: new Date().toISOString()
      });

      // Notification for Client
      draft.notifications.unshift({
        id: `notif-${crypto.randomUUID().slice(0, 8)}`,
        user_id: user.id,
        title: 'Buyurtmangiz yaratildi',
        message: `${orderNumber} raqamli buyurtma yaratildi. To'lovni amalga oshirishingiz mumkin.`,
        type: 'ORDER',
        reference_id: newOrder.id,
        is_read: false,
        created_at: new Date().toISOString()
      });
    });

    res.status(201).json({
      success: true,
      message: 'Buyurtma muvaffaqiyatli qabul qilindi.',
      order: newOrder
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// PATCH update order status
router.patch('/:id/status', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;
    const user = req.user!;

    const allowedStatuses = [
      'PENDING',
      'ACCEPTED',
      'IN_PROGRESS',
      'COMPLETED',
      'DELIVERED',
      'CANCELLED',
      'REFUNDED'
    ];

    if (!allowedStatuses.includes(status)) {
      res.status(400).json({
        success: false,
        error: `Noto'g'ri holat. Ruxsat berilganlar: ${allowedStatuses.join(', ')}`
      });
      return;
    }

    const data = db.read();
    const order = data.orders.find((o) => o.id === id || o.order_number === id);

    if (!order) {
      res.status(404).json({ success: false, error: 'Buyurtma topilmadi.' });
      return;
    }

    const isSuperAdmin = user.role === 'admin' && user.email.toLowerCase() === ADMIN_ALLOWED_EMAIL;
    const isDeveloper = order.developer_id === user.id;
    const isClient = order.customer_id === user.id;

    if (!isSuperAdmin && !isDeveloper && !isClient) {
      res.status(403).json({ success: false, error: 'Ushbu buyurtma holatini yangilash huquqi yo\'q.' });
      return;
    }

    let updatedOrder: Order | undefined;

    db.write((draft) => {
      const o = draft.orders.find((item) => item.id === order.id);
      if (!o) return;

      const oldStatus = o.status;
      o.status = status;
      o.updated_at = new Date().toISOString();

      // If status changed to DELIVERED or COMPLETED, credit developer balance
      if ((status === 'DELIVERED' || status === 'COMPLETED') && oldStatus !== 'DELIVERED' && oldStatus !== 'COMPLETED') {
        let devBal = draft.developer_balances.find((b) => b.developer_id === o.developer_id);
        if (!devBal) {
          devBal = {
            developer_id: o.developer_id,
            available_balance: 0,
            pending_balance: 0,
            total_withdrawn: 0,
            updated_at: new Date().toISOString()
          };
          draft.developer_balances.push(devBal);
        }

        // Add to developer balance
        devBal.available_balance += o.developer_amount;
        devBal.updated_at = new Date().toISOString();

        // Increment sales count on project and developer profile
        const proj = draft.projects.find((p) => p.id === o.site_id);
        if (proj) {
          proj.sales_count = (proj.sales_count || 0) + 1;
        }
        const devProf = draft.profiles.find((p) => p.id === o.developer_id);
        if (devProf) {
          devProf.sales_count = (devProf.sales_count || 0) + 1;
        }
      }

      // Notification
      const targetUserId = isDeveloper ? o.customer_id : o.developer_id;
      draft.notifications.unshift({
        id: `notif-${crypto.randomUUID().slice(0, 8)}`,
        user_id: targetUserId,
        title: `Buyurtma holati yangilandi: ${status}`,
        message: `${o.order_number} raqamli buyurtma holati "${status}" ga o'zgartirildi.`,
        type: 'ORDER',
        reference_id: o.id,
        is_read: false,
        created_at: new Date().toISOString()
      });

      updatedOrder = o;
    });

    res.json({
      success: true,
      message: 'Buyurtma holati yangilandi.',
      order: updatedOrder
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

export default router;
