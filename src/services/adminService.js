import { supabase, isSupabaseConfigured } from '../config/supabase';
import { slugify } from '../utils/validation';

// ---------------------------------------------------------------------------
// STORE & DELIVERY SETTINGS
// ---------------------------------------------------------------------------
export async function fetchStoreSettings() {
  if (!isSupabaseConfigured) {
    return {
      id: 1,
      shop_name: 'QUICK SUPERMARKET',
      tagline: 'Your Daily Needs, Delivered Fast!',
      shop_address: '',
      support_phone: '',
      support_email: '',
      support_hours: '',
      gst_number: '',
      delivery_charge: 0,
      free_delivery_above: 0,
      min_order_amount: 0,
      estimated_delivery_text: 'Same-day local home delivery',
      delivery_timings: '',
      is_store_open: true,
      custom_logo_url: '',
    };
  }
  const { data, error } = await supabase
    .from('delivery_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateStoreSettings(settings) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('delivery_settings')
    .upsert({
      id: 1,
      ...settings,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ---------------------------------------------------------------------------
// SERVICEABLE PINCODES
// ---------------------------------------------------------------------------
export async function fetchServiceablePincodes() {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('serviceable_pincodes')
    .select('*')
    .order('pincode', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function upsertServiceablePincode(record) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const payload = {
    ...(record.id ? { id: record.id } : {}),
    pincode: record.pincode.trim(),
    area_name: record.area_name.trim(),
    city: (record.city || '').trim(),
    state: (record.state || '').trim(),
    delivery_charge_override:
      record.delivery_charge_override === '' || record.delivery_charge_override === null
        ? null
        : Number(record.delivery_charge_override),
    estimated_time: (record.estimated_time || '').trim(),
    is_active: Boolean(record.is_active),
  };
  const { data, error } = await supabase
    .from('serviceable_pincodes')
    .upsert(payload, { onConflict: 'pincode' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteServiceablePincode(id) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('serviceable_pincodes').delete().eq('id', id);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// CATEGORY MANAGEMENT
// ---------------------------------------------------------------------------
export async function saveCategory(category) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const payload = {
    name: category.name.trim(),
    slug: category.slug?.trim() || slugify(category.name),
    icon: category.icon || '🛒',
    image_url: category.image_url || '',
    description: category.description || '',
    sort_order: Number(category.sort_order) || 0,
    is_active: category.is_active !== false,
    updated_at: new Date().toISOString(),
  };

  if (category.id && !String(category.id).startsWith('cat-')) {
    const { data, error } = await supabase
      .from('categories')
      .update(payload)
      .eq('id', category.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase.from('categories').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function deleteCategory(id) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('categories').delete().eq('id', id);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// PRODUCT & VARIANT MANAGEMENT
// ---------------------------------------------------------------------------
export async function saveProductWithVariants(productData, variants) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');

  const baseSlug = productData.slug?.trim() || `${slugify(productData.name)}-${Date.now().toString(36)}`;
  const productPayload = {
    category_id: productData.category_id || null,
    name: productData.name.trim(),
    slug: baseSlug,
    brand: (productData.brand || '').trim(),
    description: (productData.description || '').trim(),
    image_url: productData.image_url || '',
    gallery_urls: Array.isArray(productData.gallery_urls) ? productData.gallery_urls : [],
    is_available: Boolean(productData.is_available),
    is_featured: Boolean(productData.is_featured),
    is_todays_deal: Boolean(productData.is_todays_deal),
    is_best_seller: Boolean(productData.is_best_seller),
    is_recommended: Boolean(productData.is_recommended),
    updated_at: new Date().toISOString(),
  };

  let savedProduct;
  if (productData.id) {
    const { data, error } = await supabase
      .from('products')
      .update(productPayload)
      .eq('id', productData.id)
      .select()
      .single();
    if (error) throw error;
    savedProduct = data;
  } else {
    const { data, error } = await supabase
      .from('products')
      .insert(productPayload)
      .select()
      .single();
    if (error) throw error;
    savedProduct = data;
  }

  const existingIds = (variants || []).filter((v) => v.id && !String(v.id).startsWith('tmp-')).map((v) => v.id);
  if (productData.id) {
    const { data: currentDbVariants } = await supabase
      .from('product_variants')
      .select('id')
      .eq('product_id', savedProduct.id);
    const toDelete = (currentDbVariants || [])
      .map((v) => v.id)
      .filter((id) => !existingIds.includes(id));
    if (toDelete.length) {
      await supabase.from('product_variants').delete().in('id', toDelete);
    }
  }

  for (let i = 0; i < variants.length; i += 1) {
    const v = variants[i];
    const orig = Number(v.original_price) || 0;
    const disc = v.discounted_price !== '' && Number(v.discounted_price) > 0 ? Number(v.discounted_price) : orig;
    const variantPayload = {
      product_id: savedProduct.id,
      label: v.label.trim(),
      original_price: orig,
      discounted_price: Math.min(orig, disc),
      stock: Math.max(0, parseInt(v.stock, 10) || 0),
      sku: (v.sku || '').trim(),
      is_default: i === 0 ? true : Boolean(v.is_default),
      is_available: v.is_available !== false && (parseInt(v.stock, 10) || 0) > 0,
      updated_at: new Date().toISOString(),
    };

    if (v.id && !String(v.id).startsWith('tmp-')) {
      const { error } = await supabase
        .from('product_variants')
        .update(variantPayload)
        .eq('id', v.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('product_variants').insert(variantPayload);
      if (error) throw error;
    }
  }

  return savedProduct;
}

export async function deleteProduct(productId) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('products').delete().eq('id', productId);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// ADMIN ORDERS, CUSTOMERS & ANALYTICS
// ---------------------------------------------------------------------------
export async function fetchAllOrdersAdmin() {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      customer:profiles(id, full_name, email, phone),
      items:order_items(*),
      payments(*)
    `)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateOrderStatusAdmin(orderId, { status, payment_status, cancel_reason }) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const payload = {
    updated_at: new Date().toISOString(),
  };
  if (status) payload.status = status;
  if (payment_status) payload.payment_status = payment_status;
  if (cancel_reason !== undefined) payload.cancel_reason = cancel_reason;

  const { data, error } = await supabase
    .from('orders')
    .update(payload)
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchAllCustomersAdmin() {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function updateCustomerStatusAdmin(userId, updates) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}
