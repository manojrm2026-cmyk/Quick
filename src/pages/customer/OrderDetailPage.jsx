import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Headphones, MapPin, CreditCard, XCircle } from 'lucide-react';
import {
  cancelCustomerOrder,
  createRazorpayOrder,
  fetchOrderById,
  verifyRazorpayPayment,
} from '../../services/orderService';
import { CANCELLABLE_ORDER_STATUSES } from '../../config/constants';
import { OrderTracker } from '../../components/order/OrderTracker';
import { formatINR } from '../../utils/currency';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export function OrderDetailPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [retryingPay, setRetryingPay] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchOrderById(orderId);
      setOrder(data);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancelOrder = async () => {
    const reason = window.prompt('Optional cancellation reason:', 'Changed my mind');
    if (reason === null) return;
    setCancelling(true);
    try {
      await cancelCustomerOrder(order.id, reason || 'Cancelled by customer');
      showToast('Order cancelled and stock restored.', 'info');
      await loadOrder();
    } catch (err) {
      showToast(err.message || 'Could not cancel order.', 'error');
    } finally {
      setCancelling(false);
    }
  };

  const handleRetryOnlinePayment = async () => {
    if (!window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      document.body.appendChild(script);
      await new Promise((r) => (script.onload = r));
    }
    setRetryingPay(true);
    try {
      const rzpInit = await createRazorpayOrder(order.id);
      const rzp = new window.Razorpay({
        key: rzpInit.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: rzpInit.amount,
        currency: 'INR',
        name: 'QUICK SUPERMARKET',
        description: `Order ${order.order_number}`,
        order_id: rzpInit.razorpayOrderId,
        prefill: { email: user?.email || '' },
        theme: { color: '#047857' },
        handler: async (resp) => {
          await verifyRazorpayPayment({
            orderId: order.id,
            razorpay_order_id: resp.razorpay_order_id,
            razorpay_payment_id: resp.razorpay_payment_id,
            razorpay_signature: resp.razorpay_signature,
          });
          showToast('Payment verified and order confirmed!', 'success');
          await loadOrder();
        },
      });
      rzp.open();
    } catch (err) {
      showToast(err.message || 'Could not retry payment.', 'error');
    } finally {
      setRetryingPay(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Order not found</h1>
        <Link to="/orders" className="mt-4 inline-block text-sm font-bold text-brand-700">
          ← Back to My Orders
        </Link>
      </div>
    );
  }

  const canCancel = CANCELLABLE_ORDER_STATUSES.includes(order.status);
  const canRetryPayment =
    order.payment_method !== 'COD' &&
    order.status !== 'Cancelled' &&
    ['pending', 'failed'].includes(order.payment_status);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700">
        <ArrowLeft className="h-4 w-4" /> Back to My Orders
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-brand-950 sm:text-3xl">
            Order #{order.order_number}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Placed on {new Date(order.created_at).toLocaleString('en-IN')}
            {order.estimated_delivery ? ` • Estimated: ${order.estimated_delivery}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canRetryPayment && (
            <button
              type="button"
              disabled={retryingPay}
              onClick={handleRetryOnlinePayment}
              className="rounded-xl bg-fresh-600 px-4 py-2 text-xs font-bold text-white hover:bg-fresh-700"
            >
              {retryingPay ? 'Opening Razorpay...' : 'Complete Online Payment'}
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancelOrder}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              <XCircle className="h-4 w-4" />
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
          <Link
            to="/contact"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <Headphones className="h-4 w-4" /> Contact Support
          </Link>
        </div>
      </div>

      {/* 7-Step Order Tracker */}
      <div className="mt-6">
        <OrderTracker status={order.status} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Items */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card lg:col-span-8">
          <h2 className="font-display text-lg font-bold text-brand-950">Ordered Items</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {(order.items || []).map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-3.5">
                <div className="flex items-center gap-3">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.product_name}
                      className="h-14 w-14 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-brand-50 text-xl">
                      🛒
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.product_name}</p>
                    <p className="text-xs text-slate-500">
                      {item.variant_label} • Qty: {item.quantity} × {formatINR(item.unit_price)}
                    </p>
                  </div>
                </div>
                <p className="text-sm font-extrabold text-brand-950">
                  {formatINR(item.line_total)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Payment & Delivery Info */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-brand-950">
              <MapPin className="h-4 w-4 text-brand-700" /> Delivery Address
            </h3>
            <p className="mt-2 text-sm font-bold text-slate-900">
              {order.delivery_address?.full_name}
            </p>
            <p className="text-xs text-slate-600">Mobile: {order.delivery_address?.phone}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
              {order.delivery_address?.house_number}, {order.delivery_address?.area},{' '}
              {order.delivery_address?.city}, {order.delivery_address?.state} -{' '}
              <strong>{order.pincode}</strong>
            </p>
            {order.delivery_instructions && (
              <p className="mt-2 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">
                Note: {order.delivery_instructions}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-brand-950">
              <CreditCard className="h-4 w-4 text-brand-700" /> Payment &amp; Bill
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method</span>
                <span className="font-bold text-slate-900">{order.payment_method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Status</span>
                <span className="font-bold uppercase text-brand-700">{order.payment_status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal</span>
                <span>{formatINR(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Delivery Charge</span>
                <span>
                  {Number(order.delivery_charge) === 0
                    ? 'FREE'
                    : formatINR(order.delivery_charge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-sm font-extrabold text-brand-950">
                <span>Total</span>
                <span>{formatINR(order.total_amount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
