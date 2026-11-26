import { supabase, isSupabaseConfigured } from '../config/supabase';

async function getAuthHeaders() {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error('Please sign in to continue.');
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${session.access_token}`,
  };
}

/**
 * Create an order securely on the server (validates pincode, minimum order, stock, and totals).
 */
export async function createServerOrder(payload) {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/orders/create', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Could not place order. Please try again.');
  }
  return data;
}

/**
 * Create a Razorpay order ID on the server from the server-verified order total.
 */
export async function createRazorpayOrder(orderId) {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/payments/create-razorpay-order', {
    method: 'POST',
    headers,
    body: JSON.stringify({ orderId }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Could not initialize online payment.');
  }
  return data;
}

/**
 * Verify Razorpay signature securely on the backend before marking payment successful.
 */
export async function verifyRazorpayPayment(payload) {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/payments/verify-razorpay', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Payment verification failed.');
  }
  return data;
}

/**
 * Mark a Razorpay payment attempt as failed or cancelled by customer.
 */
export async function reportRazorpayFailure(payload) {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/payments/report-failure', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  return res.json().catch(() => ({}));
}

/**
 * Cancel an eligible order on the server (restores stock).
 */
export async function cancelCustomerOrder(orderId, reason = '') {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/orders/cancel', {
    method: 'POST',
    headers,
    body: JSON.stringify({ orderId, reason }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Unable to cancel this order.');
  }
  return data;
}

export async function fetchCustomerOrders(userId) {
  if (!isSupabaseConfigured || !userId) return [];
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      items:order_items(*),
      payments(*)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function fetchOrderById(orderId) {
  if (!isSupabaseConfigured || !orderId) return null;
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      items:order_items(*),
      payments(*)
    `)
    .eq('id', orderId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
