import { requireAuthenticatedUser } from '../_lib/auth.js';

const CANCELLABLE_STATUSES = ['Order Placed', 'Order Confirmed'];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await requireAuthenticatedUser(req);
    if (auth.error) return res.status(auth.status).json({ error: auth.error });
    const { user, profile, supabaseAdmin } = auth;

    const { orderId, reason = 'Cancelled by customer' } = req.body || {};
    if (!orderId) return res.status(400).json({ error: 'Order ID is required.' });

    const { data: order, error: fetchErr } = await supabaseAdmin
      .from('orders')
      .select('*, items:order_items(*)')
      .eq('id', orderId)
      .maybeSingle();

    if (fetchErr || !order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const isOwner = order.user_id === user.id;
    const isAdmin = profile?.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Forbidden.' });
    }

    if (!isAdmin && !CANCELLABLE_STATUSES.includes(order.status)) {
      return res.status(400).json({
        error: `Order cannot be cancelled once status is "${order.status}". Please contact support.`,
      });
    }

    if (order.status === 'Cancelled') {
      return res.status(400).json({ error: 'Order is already cancelled.' });
    }

    // Restore stock for each item
    for (const item of order.items || []) {
      if (item.variant_id) {
        const { data: v } = await supabaseAdmin
          .from('product_variants')
          .select('stock')
          .eq('id', item.variant_id)
          .maybeSingle();
        if (v) {
          const restored = (Number(v.stock) || 0) + (Number(item.quantity) || 0);
          await supabaseAdmin
            .from('product_variants')
            .update({ stock: restored, is_available: restored > 0 })
            .eq('id', item.variant_id);
        }
      }
    }

    const { data: updated, error: updateErr } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'Cancelled',
        cancel_reason: String(reason).trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', order.id)
      .select()
      .single();

    if (updateErr) {
      return res.status(500).json({ error: updateErr.message });
    }

    return res.status(200).json({ order: updated });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error cancelling order.' });
  }
}
