import { requireAuthenticatedUser } from '../_lib/auth.js';
import { verifyRazorpayPaymentSignature } from '../_lib/razorpay.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await requireAuthenticatedUser(req);
    if (auth.error) return res.status(auth.status).json({ error: auth.error });
    const { user, supabaseAdmin } = auth;

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment verification parameters.' });
    }

    const { data: paymentRow } = await supabaseAdmin
      .from('payments')
      .select('*')
      .eq('order_id', orderId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!paymentRow || paymentRow.razorpay_order_id !== razorpay_order_id) {
      return res.status(400).json({ error: 'Payment order mismatch detected.' });
    }

    const isValid = verifyRazorpayPaymentSignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!isValid) {
      await supabaseAdmin
        .from('payments')
        .update({
          status: 'failed',
          error_description: 'Invalid Razorpay HMAC-SHA256 signature.',
          updated_at: new Date().toISOString(),
        })
        .eq('id', paymentRow.id);

      await supabaseAdmin
        .from('orders')
        .update({ payment_status: 'failed', updated_at: new Date().toISOString() })
        .eq('id', orderId);

      return res.status(400).json({ error: 'Payment signature verification failed.' });
    }

    await supabaseAdmin
      .from('payments')
      .update({
        razorpay_payment_id,
        razorpay_signature,
        status: 'captured',
        error_description: '',
        updated_at: new Date().toISOString(),
      })
      .eq('id', paymentRow.id);

    const { data: updatedOrder } = await supabaseAdmin
      .from('orders')
      .update({
        payment_status: 'paid',
        status: 'Order Confirmed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .select()
      .single();

    await supabaseAdmin.from('cart_items').delete().eq('user_id', user.id);

    return res.status(200).json({ verified: true, order: updatedOrder });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error verifying payment.' });
  }
}
