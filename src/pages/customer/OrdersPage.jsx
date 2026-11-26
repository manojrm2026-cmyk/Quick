import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchCustomerOrders } from '../../services/orderService';
import { formatINR } from '../../utils/currency';

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      if (!user) return;
      try {
        const list = await fetchCustomerOrders(user.id);
        if (mounted) setOrders(list);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [user]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-extrabold text-brand-950 sm:text-3xl">
        My Orders &amp; Tracking
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Track live delivery progress, payment status, and order details
      </p>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-base font-bold text-slate-700">No orders placed yet</p>
          <Link
            to="/search"
            className="mt-4 inline-block rounded-xl bg-brand-700 px-5 py-2.5 text-xs font-bold text-white"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition hover:border-brand-400"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <p className="font-display text-base font-extrabold text-brand-950">
                    Order #{order.order_number}
                  </p>
                  <p className="text-xs text-slate-500">
                    Placed on {new Date(order.created_at).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                      order.status === 'Delivered'
                        ? 'bg-fresh-100 text-fresh-700'
                        : order.status === 'Cancelled'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-brand-100 text-brand-800'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {order.payment_method} ({order.payment_status})
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-600">
                  {order.items?.length || 0} item(s) • Delivery to Pincode {order.pincode}
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-extrabold text-brand-950">
                    {formatINR(order.total_amount)}
                  </span>
                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
