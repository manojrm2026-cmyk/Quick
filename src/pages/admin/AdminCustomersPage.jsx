import React, { useCallback, useEffect, useState } from 'react';
import { UserCheck, UserX, Eye, X } from 'lucide-react';
import {
  fetchAllCustomersAdmin,
  fetchAllOrdersAdmin,
  updateCustomerStatusAdmin,
} from '../../services/adminService';
import { formatINR } from '../../utils/currency';
import { useToast } from '../../context/ToastContext';

export function AdminCustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [custs, ords] = await Promise.all([
        fetchAllCustomersAdmin(),
        fetchAllOrdersAdmin(),
      ]);
      setCustomers(custs);
      setOrders(ords);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleActive = async (cust) => {
    try {
      await updateCustomerStatusAdmin(cust.id, { is_active: !cust.is_active });
      showToast(`Account ${cust.is_active ? 'deactivated' : 'activated'}.`, 'info');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Could not update customer.', 'error');
    }
  };

  const getCustomerOrders = (userId) => orders.filter((o) => o.user_id === userId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand-950">
          Customer Management ({customers.length})
        </h1>
        <p className="text-sm text-slate-500">
          View registered customers, inspect order history, and manage account status
        </p>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Total Spent</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => {
                const cOrders = getCustomerOrders(c.id);
                const spent = cOrders
                  .filter((o) => o.status !== 'Cancelled')
                  .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
                return (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{c.full_name || 'Unnamed'}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">{c.phone || '—'}</td>
                    <td className="px-4 py-3 text-xs font-bold uppercase text-brand-800">{c.role}</td>
                    <td className="px-4 py-3 font-semibold">{cOrders.length}</td>
                    <td className="px-4 py-3 font-bold text-brand-900">{formatINR(spent)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                          c.is_active ? 'bg-fresh-100 text-fresh-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {c.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer({ ...c, orders: cOrders })}
                          className="rounded-lg border border-slate-200 p-1.5 text-brand-700 hover:bg-brand-50"
                          title="View Order History"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {c.role !== 'admin' && (
                          <button
                            type="button"
                            onClick={() => toggleActive(c)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                            title={c.is_active ? 'Deactivate Account' : 'Activate Account'}
                          >
                            {c.is_active ? (
                              <UserX className="h-4 w-4 text-red-600" />
                            ) : (
                              <UserCheck className="h-4 w-4 text-fresh-600" />
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-extrabold text-brand-950">
                Order History — {selectedCustomer.full_name || selectedCustomer.email}
              </h2>
              <button type="button" onClick={() => setSelectedCustomer(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {selectedCustomer.orders.length === 0 ? (
                <p className="text-sm text-slate-500">This customer has not placed any orders yet.</p>
              ) : (
                selectedCustomer.orders.map((o) => (
                  <div key={o.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                    <div className="flex justify-between font-bold text-brand-950">
                      <span>#{o.order_number}</span>
                      <span>{formatINR(o.total_amount)}</span>
                    </div>
                    <p className="mt-1 text-slate-500">
                      {o.status} • {o.payment_method} ({o.payment_status}) •{' '}
                      {new Date(o.created_at).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
