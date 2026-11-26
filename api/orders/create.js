import { requireAuthenticatedUser } from '../_lib/auth.js';

const VALID_METHODS = ['COD', 'UPI', 'DEBIT_CARD', 'CREDIT_CARD'];

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const auth = await requireAuthenticatedUser(req);
    if (auth.error) return res.status(auth.status).json({ error: auth.error });
    const { user, supabaseAdmin } = auth;

    const { items, deliveryAddress, paymentMethod, deliveryInstructions = '' } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }
    if (!VALID_METHODS.includes(paymentMethod)) {
      return res.status(400).json({ error: 'Invalid payment method selected.' });
    }
    if (!deliveryAddress || !deliveryAddress.pincode || !deliveryAddress.house_number || !deliveryAddress.area || !deliveryAddress.city || !deliveryAddress.state || !deliveryAddress.full_name || !deliveryAddress.phone) {
      return res.status(400).json({ error: 'Complete delivery address and contact details are required.' });
    }

    const pincode = String(deliveryAddress.pincode).trim();
    if (!/^[1-9]\d{5}$/.test(pincode)) {
      return res.status(400).json({ error: 'Enter a valid 6-digit Indian pincode.' });
    }

    // 1. Validate store open status & settings
    const { data: settings, error: settingsErr } = await supabaseAdmin
      .from('delivery_settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (settingsErr || !settings) {
      return res.status(500).json({ error: 'Store delivery settings are not initialized.' });
    }
    if (settings.is_store_open === false) {
      return res.status(400).json({ error: 'Store is temporarily closed for new orders.' });
    }

    // 2. Validate pincode serviceability
    const { data: pinRow } = await supabaseAdmin
      .from('serviceable_pincodes')
      .select('*')
      .eq('pincode', pincode)
      .eq('is_active', true)
      .maybeSingle();

    if (!pinRow) {
      return res.status(400).json({
        error: `Home delivery is currently not available for pincode ${pincode}.`,
      });
    }

    // 3. Fetch authoritative product & variant rows from DB
    const variantIds = items.map((i) => i.variantId);
    const { data: dbVariants, error: varErr } = await supabaseAdmin
      .from('product_variants')
      .select(`
        *,
        product:products(id, name, brand, image_url, is_available, sales_count)
      `)
      .in('id', variantIds);

    if (varErr || !dbVariants) {
      return res.status(500).json({ error: 'Could not verify product inventory.' });
    }

    const variantMap = new Map(dbVariants.map((v) => [v.id, v]));

    let originalSubtotal = 0;
    let subtotal = 0;
    const orderItemsToInsert = [];

    for (const reqItem of items) {
      const qty = parseInt(reqItem.quantity, 10);
      if (!Number.isInteger(qty) || qty <= 0) {
        return res.status(400).json({ error: 'Invalid item quantity.' });
      }
      const v = variantMap.get(reqItem.variantId);
      if (!v || !v.product) {
        return res.status(400).json({ error: 'One or more products no longer exist.' });
      }
      if (!v.product.is_available || !v.is_available) {
        return res.status(400).json({ error: `${v.product.name} (${v.label}) is currently unavailable.` });
      }
      if (v.stock < qty) {
        return res.status(400).json({
          error: `Insufficient stock for ${v.product.name} (${v.label}). Available: ${v.stock}`,
        });
      }

      const orig = Number(v.original_price) || 0;
      const unitPrice = Number(v.discounted_price) > 0 && Number(v.discounted_price) <= orig
        ? Number(v.discounted_price)
        : orig;

      originalSubtotal += orig * qty;
      subtotal += unitPrice * qty;

      orderItemsToInsert.push({
        product_id: v.product.id,
        variant_id: v.id,
        product_name: v.product.name,
        variant_label: v.label,
        brand: v.product.brand || '',
        image_url: v.product.image_url || '',
        unit_original_price: orig,
        unit_price: unitPrice,
        quantity: qty,
        line_total: Number((unitPrice * qty).toFixed(2)),
        _currentStock: v.stock,
        _currentSalesCount: Number(v.product.sales_count || 0),
      });
    }

    const minOrder = Number(settings.min_order_amount || 0);
    if (minOrder > 0 && subtotal < minOrder) {
      return res.status(400).json({
        error: `Minimum order amount is ₹${minOrder}. Your subtotal is ₹${subtotal.toFixed(2)}.`,
      });
    }

    const baseDelivery =
      pinRow.delivery_charge_override !== null && pinRow.delivery_charge_override !== undefined
        ? Number(pinRow.delivery_charge_override)
        : Number(settings.delivery_charge || 0);

    const freeAbove = Number(settings.free_delivery_above || 0);
    const deliveryCharge = freeAbove > 0 && subtotal >= freeAbove ? 0 : baseDelivery;
    const discountTotal = Number(Math.max(0, originalSubtotal - subtotal).toFixed(2));
    const totalAmount = Number((subtotal + deliveryCharge).toFixed(2));

    // 4. Deduct stock atomically per variant (conditional update prevents race oversell)
    const deducted = [];
    for (const item of orderItemsToInsert) {
      const { data: updatedVar, error: stockErr } = await supabaseAdmin
        .from('product_variants')
        .update({
          stock: item._currentStock - item.quantity,
          is_available: item._currentStock - item.quantity > 0,
          updated_at: new Date().toISOString(),
        })
        .eq('id', item.variant_id)
        .gte('stock', item.quantity)
        .select('id')
        .maybeSingle();

      if (stockErr || !updatedVar) {
        // Rollback previous deductions
        for (const d of deducted) {
          await supabaseAdmin
            .from('product_variants')
            .update({ stock: d.prevStock, is_available: true })
            .eq('id', d.variantId);
        }
        return res.status(409).json({
          error: `Stock just changed for ${item.product_name} (${item.variant_label}). Please review your cart.`,
        });
      }
      deducted.push({ variantId: item.variant_id, prevStock: item._currentStock });
    }

    // Update sales count on products
    for (const item of orderItemsToInsert) {
      await supabaseAdmin
        .from('products')
        .update({ sales_count: item._currentSalesCount + item.quantity })
        .eq('id', item.product_id);
    }

    // 5. Generate unique Order ID (QS-YYYYMMDD-XXXXXX)
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randPart = Math.random().toString(36).substring(2, 8).toUpperCase();
    const orderNumber = `QS-${datePart}-${randPart}`;

    const isCod = paymentMethod === 'COD';
    const { data: order, error: orderErr } = await supabaseAdmin
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: user.id,
        status: 'Order Placed',
        payment_method: paymentMethod,
        payment_status: isCod ? 'cod_pending' : 'pending',
        subtotal: Number(subtotal.toFixed(2)),
        discount_total: discountTotal,
        delivery_charge: Number(deliveryCharge.toFixed(2)),
        total_amount: totalAmount,
        delivery_address: {
          full_name: String(deliveryAddress.full_name).trim(),
          phone: String(deliveryAddress.phone).trim(),
          house_number: String(deliveryAddress.house_number).trim(),
          area: String(deliveryAddress.area).trim(),
          city: String(deliveryAddress.city).trim(),
          state: String(deliveryAddress.state).trim(),
          pincode,
          landmark: String(deliveryAddress.landmark || '').trim(),
        },
        delivery_instructions: String(deliveryInstructions || '').trim(),
        pincode,
        estimated_delivery: pinRow.estimated_time || settings.estimated_delivery_text || '',
      })
      .select()
      .single();

    if (orderErr || !order) {
      return res.status(500).json({ error: orderErr?.message || 'Failed to create order.' });
    }

    // 6. Insert order items
    const cleanItems = orderItemsToInsert.map(({ _currentStock, _currentSalesCount, ...rest }) => ({
      ...rest,
      order_id: order.id,
    }));
    const { error: itemsErr } = await supabaseAdmin.from('order_items').insert(cleanItems);
    if (itemsErr) {
      return res.status(500).json({ error: 'Order created but failed to save items.' });
    }

    // 7. Insert initial payment record
    const { error: payErr } = await supabaseAdmin.from('payments').insert({
      order_id: order.id,
      user_id: user.id,
      method: paymentMethod,
      provider: isCod ? 'cod' : 'razorpay',
      amount: totalAmount,
      currency: 'INR',
      status: isCod ? 'cod_pending' : 'created',
    });
    if (payErr) {
      return res.status(500).json({ error: 'Order created but payment record failed.' });
    }

    // 8. Clear user's cart on COD immediate placement (for online payments, cart clears on verification)
    if (isCod) {
      await supabaseAdmin.from('cart_items').delete().eq('user_id', user.id);
    }

    return res.status(201).json({ order });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error creating order.' });
  }
}
