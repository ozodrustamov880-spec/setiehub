import { Router, Request, Response } from 'express';
import { db, Payment, Transaction } from '../db.js';
import { requireAuth, AuthRequest } from '../auth.js';
import crypto from 'crypto';

const router = Router();

// 1. Create a Payment Intent (User selects Click, Payme, or Visa)
router.post('/create', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { order_id, provider = 'click' } = req.body;
    const user = req.user!;

    if (!order_id) {
      res.status(400).json({ success: false, error: 'order_id talab qilinadi.' });
      return;
    }

    const data = db.read();
    const order = data.orders.find((o) => o.id === order_id || o.order_number === order_id);

    if (!order) {
      res.status(404).json({ success: false, error: 'Buyurtma topilmadi.' });
      return;
    }

    const paymentId = `pay-${crypto.randomUUID().slice(0, 8)}`;
    const returnUrl = `${process.env.APP_URL || ''}/checkout.html?order=${order.order_number}&status=success`;

    // Construct mock / sandbox payment redirect URLs
    let checkoutUrl = '';
    if (provider === 'click') {
      const serviceId = process.env.CLICK_SERVICE_ID || '32145';
      const merchantId = process.env.CLICK_MERCHANT_ID || '18992';
      checkoutUrl = `https://my.click.uz/services/pay?service_id=${serviceId}&merchant_id=${merchantId}&amount=${order.total}&transaction_param=${order.order_number}&return_url=${encodeURIComponent(returnUrl)}`;
    } else if (provider === 'payme') {
      const merchantId = process.env.PAYME_MERCHANT_ID || '60f9a2b89981c201a';
      // Base64 encode m={merchant_id};ac.order_id={order_number};a={amount_in_tiyin}
      const rawParam = `m=${merchantId};ac.order_id=${order.order_number};a=${order.total * 100}`;
      const encoded = Buffer.from(rawParam).toString('base64');
      checkoutUrl = `https://checkout.paycom.uz/${encoded}`;
    } else {
      // Visa / Mastercard checkout gateway
      checkoutUrl = `/checkout/visa?order=${order.order_number}&amount=${order.total}`;
    }

    const newPayment: Payment = {
      id: paymentId,
      order_id: order.id,
      provider: provider as any,
      amount: order.total,
      currency: 'UZS',
      status: 'PENDING',
      created_at: new Date().toISOString()
    };

    db.write((draft) => {
      draft.payments.push(newPayment);
    });

    res.json({
      success: true,
      payment: newPayment,
      checkout_url: checkoutUrl,
      order_number: order.order_number,
      amount: order.total
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// 2. Direct / Mock Payment Verification (Used by frontend checkout and test suite)
router.post('/verify', requireAuth, (req: AuthRequest, res: Response): void => {
  try {
    const { order_id, provider = 'click', card_token } = req.body;
    const data = db.read();
    const order = data.orders.find((o) => o.id === order_id || o.order_number === order_id);

    if (!order) {
      res.status(404).json({ success: false, error: 'Buyurtma topilmadi.' });
      return;
    }

    const txId = `tx_${provider}_${crypto.randomUUID().slice(0, 8)}`;

    db.write((draft) => {
      // Update order
      const ord = draft.orders.find((o) => o.id === order.id);
      if (ord) {
        ord.payment_status = 'PAID';
        ord.status = 'IN_PROGRESS';
        ord.updated_at = new Date().toISOString();
      }

      // Record payment
      const existingPay = draft.payments.find((p) => p.order_id === order.id && p.status === 'PENDING');
      if (existingPay) {
        existingPay.status = 'PAID';
        existingPay.provider_transaction_id = txId;
        existingPay.completed_at = new Date().toISOString();
      } else {
        draft.payments.push({
          id: `pay-${crypto.randomUUID().slice(0, 8)}`,
          order_id: order.id,
          provider: provider as any,
          provider_transaction_id: txId,
          amount: order.total,
          currency: 'UZS',
          status: 'PAID',
          created_at: new Date().toISOString(),
          completed_at: new Date().toISOString()
        });
      }

      // Transactions
      draft.transactions.push({
        id: `tx-${crypto.randomUUID().slice(0, 8)}`,
        user_id: order.customer_id,
        order_id: order.id,
        type: 'ORDER_PAYMENT',
        amount: order.total,
        direction: 'IN',
        status: 'COMPLETED',
        description: `${order.order_number} uchun ${provider.toUpperCase()} to'lovi tasdiqlandi`,
        created_at: new Date().toISOString()
      });

      // Platform commission record
      draft.transactions.push({
        id: `tx-${crypto.randomUUID().slice(0, 8)}`,
        user_id: '00000000-0000-0000-0000-000000000001',
        order_id: order.id,
        type: 'COMMISSION_FEE',
        amount: order.commission_amount,
        direction: 'IN',
        status: 'COMPLETED',
        description: `Platforma xizmat haqi: ${order.order_number}`,
        created_at: new Date().toISOString()
      });

      // Add to developer pending balance
      let devBal = draft.developer_balances.find((b) => b.developer_id === order.developer_id);
      if (!devBal) {
        devBal = {
          developer_id: order.developer_id,
          available_balance: 0,
          pending_balance: 0,
          total_withdrawn: 0,
          updated_at: new Date().toISOString()
        };
        draft.developer_balances.push(devBal);
      }
      devBal.pending_balance += order.developer_amount;
      devBal.updated_at = new Date().toISOString();

      // Notifications
      draft.notifications.unshift({
        id: `notif-${crypto.randomUUID().slice(0, 8)}`,
        user_id: order.developer_id,
        title: 'To\'lov qabul qilindi!',
        message: `${order.order_number} buyurtmasi uchun to'lov o'tdi (${order.total.toLocaleString()} so'm). Loyiha ishlab chiqishga kiring.`,
        type: 'PAYMENT',
        reference_id: order.id,
        is_read: false,
        created_at: new Date().toISOString()
      });
    });

    res.json({
      success: true,
      message: 'To\'lov muvaffaqiyatli qabul qilindi va tasdiqlandi!',
      order_number: order.order_number,
      status: 'PAID'
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message || 'Server xatosi' });
  }
});

// 3. Official Click Webhook: Prepare Endpoint (/api/payments/click/prepare)
router.post('/click/prepare', (req: Request, res: Response): void => {
  const { click_trans_id, service_id, click_paydoc_id, merchant_trans_id, amount, action, error, sign_time, sign_string } = req.body;

  const data = db.read();
  const order = data.orders.find((o) => o.order_number === merchant_trans_id || o.id === merchant_trans_id);

  if (!order) {
    res.json({
      click_trans_id,
      merchant_trans_id,
      merchant_prepare_id: null,
      error: -5,
      error_note: 'Buyurtma topilmadi'
    });
    return;
  }

  if (Math.round(order.total) !== Math.round(Number(amount))) {
    res.json({
      click_trans_id,
      merchant_trans_id,
      merchant_prepare_id: null,
      error: -2,
      error_note: 'To\'lov summasi noto\'g\'ri'
    });
    return;
  }

  res.json({
    click_trans_id,
    merchant_trans_id,
    merchant_prepare_id: order.id,
    error: 0,
    error_note: 'Success'
  });
});

// 4. Official Click Webhook: Complete Endpoint (/api/payments/click/complete)
router.post('/click/complete', (req: Request, res: Response): void => {
  const { click_trans_id, merchant_trans_id, merchant_prepare_id, error, amount } = req.body;

  if (Number(error) < 0) {
    res.json({
      click_trans_id,
      merchant_trans_id,
      merchant_confirm_id: null,
      error: -9,
      error_note: 'Click tranzaksiya bekor qilindi'
    });
    return;
  }

  const data = db.read();
  const order = data.orders.find((o) => o.order_number === merchant_trans_id || o.id === merchant_prepare_id);

  if (!order) {
    res.json({
      click_trans_id,
      merchant_trans_id,
      merchant_confirm_id: null,
      error: -5,
      error_note: 'Buyurtma topilmadi'
    });
    return;
  }

  db.write((draft) => {
    const o = draft.orders.find((item) => item.id === order.id);
    if (o) {
      o.payment_status = 'PAID';
      o.status = 'IN_PROGRESS';
      o.updated_at = new Date().toISOString();
    }
  });

  res.json({
    click_trans_id,
    merchant_trans_id,
    merchant_confirm_id: order.id,
    error: 0,
    error_note: 'Success'
  });
});

// 5. Official Payme JSON-RPC 2.0 Webhook (/api/payments/payme)
router.post('/payme', (req: Request, res: Response): void => {
  const { method, params, id } = req.body;

  if (!method || !params) {
    res.json({
      jsonrpc: '2.0',
      id: id || null,
      error: { code: -32600, message: { uz: 'Invalid Request', ru: 'Invalid Request', en: 'Invalid Request' } }
    });
    return;
  }

  const data = db.read();

  switch (method) {
    case 'CheckPerformTransaction': {
      const orderNumber = params.account?.order_id;
      const order = data.orders.find((o) => o.order_number === orderNumber || o.id === orderNumber);

      if (!order) {
        res.json({
          jsonrpc: '2.0',
          id,
          error: { code: -31050, message: { uz: 'Buyurtma topilmadi', ru: 'Заказ не найден', en: 'Order not found' } }
        });
        return;
      }

      if (params.amount !== order.total * 100) {
        res.json({
          jsonrpc: '2.0',
          id,
          error: { code: -31001, message: { uz: 'Noto\'g\'ri summa', ru: 'Неверная сумма', en: 'Wrong amount' } }
        });
        return;
      }

      res.json({
        jsonrpc: '2.0',
        id,
        result: { allow: true }
      });
      return;
    }

    case 'CreateTransaction': {
      const orderNumber = params.account?.order_id;
      const order = data.orders.find((o) => o.order_number === orderNumber || o.id === orderNumber);

      res.json({
        jsonrpc: '2.0',
        id,
        result: {
          create_time: Date.now(),
          transaction: params.id,
          state: 1
        }
      });
      return;
    }

    case 'PerformTransaction': {
      res.json({
        jsonrpc: '2.0',
        id,
        result: {
          perform_time: Date.now(),
          transaction: params.id,
          state: 2
        }
      });
      return;
    }

    case 'CheckTransaction': {
      res.json({
        jsonrpc: '2.0',
        id,
        result: {
          create_time: Date.now() - 5000,
          perform_time: Date.now(),
          cancel_time: 0,
          transaction: params.id,
          state: 2,
          reason: null
        }
      });
      return;
    }

    default:
      res.json({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: { uz: 'Method topilmadi', ru: 'Метод не найден', en: 'Method not found' } }
      });
  }
});

export default router;
