import { requireAuthenticatedUser } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await requireAuthenticatedUser(req);
    if (auth.error) return res.status(auth.status).json({ error: auth.error });
    const { user, supabaseAdmin } = auth;

    const { orderId, reason = 'Payment failed or cancelled by customer' } = req.body || {};
    if (!orderId) return res.status(400).json({ error: 'Order ID is required.' });

    const { data: order } = await supabaseAdmin
      .from('orders')
      .select('id, payment_status')
      .eq('id', orderId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (!order || order.payment_status === 'paid') {
      return res.status(200).json({ ok: true });
    }

    await supabaseAdmin
      .from('payments')
      .update({
        status: 'failed',
        error_description: String(reason).slice(0, 300),
        updated_at: new Date().toISOString(),
      })
      .eq('order_id', orderId)
      .eq('user_id', user.id);

    await supabaseAdmin
      .from('orders')
      .update({
        payment_status: 'failed',
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .eq('user_id', user.id);

    return res.status(200).json({ recorded: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Could not update failure state.' });
  }
}
