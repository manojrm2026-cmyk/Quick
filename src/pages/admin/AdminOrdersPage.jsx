import React, { useCallback, useEffect, useState } from 'react';
import { Eye, CheckCircle, XCircle, X } from 'lucide-react';
import { fetchAllOrdersAdmin, updateOrderStatusAdmin } from '../../services/adminService';
import { cancelCustomerOrder } from '../../services/orderService';
import { ORDER_STATUSES } from '../../config/constants';
import { formatINR } from '../../utils/currency';
import { useToast } from '../../context/ToastContext';

export function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAllOrdersAdmin();
      setOrders(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (order, newStatus) => {
    try {
      if (newStatus === 'Cancelled') {
        await cancelCustomerOrder(order.id, 'Cancelled by Admin');
      } else {
        await updateOrderStatusAdmin(order.id, { status: newStatus });
      }
      showToast(`Order ${order.order_number} updated to "${newStatus}"`, 'success');
      await loadOrders();
      if (selectedOrder?.id === order.id) {
        setSelectedOrder((o) => (o ? { ...o, status: newStatus } : null));
      }
    } catch (err) {
      showToast(err.message || 'Could not update order status.', 'error');
    }
  };

  const handlePaymentStatusChange = async (orderId, paymentStatus) => {
    try {
      await updateOrderStatusAdmin(orderId, { payment_status: paymentStatus });
      showToast(`Payment status updated to ${paymentStatus}`, 'success');
      await loadOrders();
    } catch (err) {
      showToast(err.message || 'Could not update payment status.', 'error');
    }
  };

  const filtered = orders.filter((o) => {
    if (filterStatus !== 'ALL' && o.status !== filterStatus) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${o.order_number} ${o.pincode} ${o.delivery_address?.full_name || ''} ${
      o.delivery_address?.phone || ''
    }`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand-950">
          Order Management ({orders.length})
        </h1>
        <p className="text-sm text-slate-500">
          Accept or reject orders, update 7-stage delivery progress, and monitor payment status
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Order ID, customer name, phone, pincode..."
          className="w-full max-w-sm rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm focus:border-brand-600 focus:outline-none"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold"
        >
          <option value="ALL">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No orders match your filters yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Order Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-bold text-brand-950">{order.order_number}</p>
                    <p className="text-[11px] text-slate-400">
                      {new Date(order.created_at).toLocaleString('en-IN')}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-bold text-slate-800">{order.delivery_address?.full_name}</p>
                    <p className="text-slate-500">
                      {order.delivery_address?.phone} • Pin {order.pincode}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-extrabold text-brand-900">
                    {formatINR(order.total_amount)}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-bold">{order.payment_method}</span>
                    <div className="mt-1">
                      <select
                        value={order.payment_status}
                        onChange={(e) => handlePaymentStatusChange(order.id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold"
                      >
                        <option value="pending">pending</option>
                        <option value="paid">paid</option>
                        <option value="failed">failed</option>
                        <option value="cod_pending">cod_pending</option>
                        <option value="cod_collected">cod_collected</option>
                        <option value="refunded">refunded</option>
                      </select>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order, e.target.value)}
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-brand-900"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {order.status === 'Order Placed' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(order, 'Order Confirmed')}
                            title="Accept Order"
                            className="rounded-lg bg-fresh-100 p-1.5 text-fresh-700 hover:bg-fresh-200"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(order, 'Cancelled')}
                            title="Reject / Cancel Order"
                            className="rounded-lg bg-red-100 p-1.5 text-red-700 hover:bg-red-200"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        title="View Details"
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Detail Drawer/Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-extrabold text-brand-950">
                Order #{selectedOrder.order_number}
              </h2>
              <button type="button" onClick={() => setSelectedOrder(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-2xl bg-slate-50 p-4 text-xs">
                <p className="font-bold text-slate-900">
                  {selectedOrder.delivery_address?.full_name} ({selectedOrder.delivery_address?.phone})
                </p>
                <p className="mt-1 text-slate-700">
                  {selectedOrder.delivery_address?.house_number},{' '}
                  {selectedOrder.delivery_address?.area}, {selectedOrder.delivery_address?.city},{' '}
                  {selectedOrder.delivery_address?.state} - {selectedOrder.pincode}
                </p>
                {selectedOrder.delivery_address?.landmark && (
                  <p className="mt-0.5 text-slate-500">
                    Landmark: {selectedOrder.delivery_address.landmark}
                  </p>
                )}
                {selectedOrder.delivery_instructions && (
                  <p className="mt-1 font-semibold text-brand-800">
                    Instructions: {selectedOrder.delivery_instructions}
                  </p>
                )}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase text-slate-500">Items</h3>
                <div className="mt-2 divide-y divide-slate-100">
                  {(selectedOrder.items || []).map((item) => (
                    <div key={item.id} className="flex justify-between py-2 text-xs">
                      <span>
                        {item.quantity}x <strong>{item.product_name}</strong> ({item.variant_label})
                      </span>
                      <span className="font-bold">{formatINR(item.line_total)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatINR(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charge</span>
                  <span>{formatINR(selectedOrder.delivery_charge)}</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-brand-950">
                  <span>Total</span>
                  <span>{formatINR(selectedOrder.total_amount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
