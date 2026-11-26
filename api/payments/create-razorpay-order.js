import { requireAuthenticatedUser } from '../_lib/auth.js';
import { createRazorpayOrderApi } from '../_lib/razorpay.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await requireAuthenticatedUser(req);
    if (auth.error) return res.status(auth.status).json({ error: auth.error });
    const { user, supabaseAdmin } = auth;

    const { orderId } = req.body || {};
    if (!orderId) return res.status(400).json({ error: 'Order ID is required.' });

    const { data: order, error: orderErr } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (orderErr || !order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    if (order.payment_method === 'COD') {
      return res.status(400).json({ error: 'Cash on Delivery orders do not require online payment.' });
    }

    if (order.payment_status === 'paid') {
      return res.status(400).json({ error: 'This order is already paid.' });
    }

    const amountPaise = Math.round(Number(order.total_amount) * 100);
    if (amountPaise < 100) {
      return res.status(400).json({ error: 'Order amount must be at least ₹1.00 for Razorpay.' });
    }

    const { order: rzpOrder, keyId } = await createRazorpayOrderApi({
      amountPaise,
      receipt: order.order_number,
      notes: {
        quick_order_id: order.id,
        quick_order_number: order.order_number,
        customer_id: user.id,
      },
    });

    await supabaseAdmin
      .from('payments')
      .update({
        razorpay_order_id: rzpOrder.id,
        status: 'created',
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', order.id);

    return res.status(200).json({
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId,
      orderNumber: order.order_number,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Could not initialize Razorpay payment.' });
  }
}
