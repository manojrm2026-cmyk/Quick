import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';
import { verifyRazorpayWebhookSignature } from '../_lib/razorpay.js';

export const config = {
  api: { bodyParser: false },
};

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const rawBody = await readRawBody(req);
    const sig = req.headers['x-razorpay-signature'];

    if (!verifyRazorpayWebhookSignature(rawBody, sig)) {
      return res.status(400).json({ error: 'Invalid webhook signature.' });
    }

    const event = JSON.parse(rawBody);
    const paymentEntity = event?.payload?.payment?.entity;
    const rzpOrderId = paymentEntity?.order_id;
    const rzpPaymentId = paymentEntity?.id;

    if (!rzpOrderId) return res.status(200).json({ received: true });

    const supabaseAdmin = getSupabaseAdmin();
    const { data: payRow } = await supabaseAdmin
      .from('payments')
      .select('*')
      .eq('razorpay_order_id', rzpOrderId)
      .maybeSingle();

    if (!payRow) return res.status(200).json({ received: true });

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      await supabaseAdmin
        .from('payments')
        .update({
          razorpay_payment_id: rzpPaymentId,
          status: 'captured',
          raw_payload: event,
          updated_at: new Date().toISOString(),
        })
        .eq('id', payRow.id);

      await supabaseAdmin
        .from('orders')
        .update({
          payment_status: 'paid',
          status: 'Order Confirmed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', payRow.order_id);
    } else if (event.event === 'payment.failed') {
      await supabaseAdmin
        .from('payments')
        .update({
          razorpay_payment_id: rzpPaymentId,
          status: 'failed',
          error_description: paymentEntity?.error_description || 'Payment failed',
          raw_payload: event,
          updated_at: new Date().toISOString(),
        })
        .eq('id', payRow.id);

      await supabaseAdmin
        .from('orders')
        .update({ payment_status: 'failed', updated_at: new Date().toISOString() })
        .eq('id', payRow.order_id);
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Webhook error' });
  }
}
