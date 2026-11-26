import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Users,
  Package,
  IndianRupee,
  TrendingUp,
  Calendar,
  Award,
} from 'lucide-react';
import { fetchAllCustomersAdmin, fetchAllOrdersAdmin } from '../../services/adminService';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/currency';

export function AdminDashboardPage() {
  const { products } = useStore();
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const [ords, custs] = await Promise.all([
          fetchAllOrdersAdmin(),
          fetchAllCustomersAdmin(),
        ]);
        if (!mounted) return;
        setOrders(ords);
        setCustomers(custs);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const analytics = useMemo(() => {
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const monthKey = now.toISOString().slice(0, 7);

    const nonCancelled = orders.filter((o) => o.status !== 'Cancelled');
    const todaysOrders = orders.filter((o) => (o.created_at || '').slice(0, 10) === todayKey);

    const dailySales = nonCancelled
      .filter((o) => (o.created_at || '').slice(0, 10) === todayKey)
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    const monthlySales = nonCancelled
      .filter((o) => (o.created_at || '').slice(0, 7) === monthKey)
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    const totalRevenue = nonCancelled.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

    // Last 7 days daily sales chart
    const last7Days = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
      const amount = nonCancelled
        .filter((o) => (o.created_at || '').slice(0, 10) === key)
        .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
      last7Days.push({ key, label, amount });
    }
    const maxDaily = Math.max(1, ...last7Days.map((d) => d.amount));

    // Last 6 months monthly sales chart
    const last6Months = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString('en-IN', { month: 'short' });
      const amount = nonCancelled
        .filter((o) => (o.created_at || '').slice(0, 7) === key)
        .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
      last6Months.push({ key, label, amount });
    }
    const maxMonthly = Math.max(1, ...last6Months.map((m) => m.amount));

    // Best selling products (from orders + product sales_count)
    const itemStats = new Map();
    for (const o of nonCancelled) {
      for (const item of o.items || []) {
        const key = item.product_id || item.product_name;
        const curr = itemStats.get(key) || { name: item.product_name, qty: 0, revenue: 0 };
        curr.qty += Number(item.quantity || 0);
        curr.revenue += Number(item.line_total || 0);
        itemStats.set(key, curr);
      }
    }
    const bestSellers = Array.from(itemStats.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      totalOrders: orders.length,
      todaysOrdersCount: todaysOrders.length,
      totalCustomers: customers.filter((c) => c.role === 'customer').length,
      totalProducts: products.length,
      dailySales,
      monthlySales,
      totalRevenue,
      last7Days,
      maxDaily,
      last6Months,
      maxMonthly,
      bestSellers,
    };
  }, [orders, customers, products]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-28 animate-pulse rounded-2xl bg-slate-200" />
        ))}
      </div>
    );
  }

  const kpis = [
    { label: 'Total Revenue', value: formatINR(analytics.totalRevenue), icon: IndianRupee, color: 'bg-brand-700' },
    { label: 'Monthly Sales', value: formatINR(analytics.monthlySales), icon: TrendingUp, color: 'bg-fresh-600' },
    { label: 'Daily Sales (Today)', value: formatINR(analytics.dailySales), icon: Calendar, color: 'bg-emerald-700' },
    { label: "Today's Orders", value: analytics.todaysOrdersCount, icon: ShoppingBag, color: 'bg-amber-500' },
    { label: 'Total Orders', value: analytics.totalOrders, icon: ShoppingBag, color: 'bg-brand-900' },
    { label: 'Total Customers', value: analytics.totalCustomers, icon: Users, color: 'bg-teal-700' },
    { label: 'Total Products', value: analytics.totalProducts, icon: Package, color: 'bg-green-700' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-brand-950">
            Business Analytics &amp; Reports
          </h1>
          <p className="text-sm text-slate-500">
            Real-time QUICK SUPERMARKET sales, order volume, and inventory metrics
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/products"
            className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800"
          >
            + Add Product
          </Link>
          <Link
            to="/admin/orders"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-slate-500">{kpi.label}</span>
              <span className={`rounded-xl p-2 text-white ${kpi.color}`}>
                <kpi.icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-extrabold text-brand-950">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="font-display text-base font-bold text-brand-950">
            Daily Sales (Last 7 Days)
          </h2>
          <div className="mt-6 flex h-48 items-end gap-3">
            {analytics.last7Days.map((d) => {
              const pct = Math.max(4, Math.round((d.amount / analytics.maxDaily) * 100));
              return (
                <div key={d.key} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-500">
                    {d.amount > 0 ? formatINR(d.amount) : '₹0'}
                  </span>
                  <div className="flex h-32 w-full items-end rounded-xl bg-slate-100 p-1">
                    <div
                      style={{ height: `${pct}%` }}
                      className="w-full rounded-lg bg-gradient-to-t from-brand-700 to-fresh-500 transition-all"
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-600">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="font-display text-base font-bold text-brand-950">
            Monthly Sales (Last 6 Months)
          </h2>
          <div className="mt-6 flex h-48 items-end gap-3">
            {analytics.last6Months.map((m) => {
              const pct = Math.max(4, Math.round((m.amount / analytics.maxMonthly) * 100));
              return (
                <div key={m.key} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-500">
                    {m.amount > 0 ? formatINR(m.amount) : '₹0'}
                  </span>
                  <div className="flex h-32 w-full items-end rounded-xl bg-slate-100 p-1">
                    <div
                      style={{ height: `${pct}%` }}
                      className="w-full rounded-lg bg-gradient-to-t from-brand-900 to-brand-500 transition-all"
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-600">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Best Selling Products */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-brand-950">
          <Award className="h-5 w-5 text-amber-500" /> Best-Selling Products
        </h2>
        {analytics.bestSellers.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Sales rankings will populate automatically once customers place orders.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2">Product</th>
                  <th className="py-2">Units Sold</th>
                  <th className="py-2">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {analytics.bestSellers.map((item) => (
                  <tr key={item.name}>
                    <td className="py-3 font-semibold text-slate-900">{item.name}</td>
                    <td className="py-3 text-slate-700">{item.qty}</td>
                    <td className="py-3 font-bold text-brand-800">{formatINR(item.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
