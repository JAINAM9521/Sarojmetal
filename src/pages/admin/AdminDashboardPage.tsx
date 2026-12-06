import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useStore } from '../../context/StoreContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from './adminNav';
import { formatDate, formatDateTime, formatINR } from '../../utils/format';

const PIE_COLORS = ['#171717', '#C9A34E', '#15803D', '#D97706', '#E50012', '#737373'];

export function AdminDashboardPage() {
  const { db } = useStore();
  const [dateRange, setDateRange] = useState<'all' | '30d' | '7d'>('all');

  const filteredOrders = useMemo(() => {
    if (dateRange === 'all') return db.orders;
    const days = dateRange === '7d' ? 7 : 30;
    const cutoff = Date.now() - days * 86400000;
    return db.orders.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
  }, [db.orders, dateRange]);

  const totalRevenue = useMemo(
    () =>
      filteredOrders
        .filter((o) => o.orderStatus !== 'Cancelled' && o.paymentStatus !== 'Refunded')
        .reduce((s, o) => s + o.totalAmount, 0),
    [filteredOrders]
  );

  const pendingOrders = filteredOrders.filter((o) =>
    ['Order Placed', 'Confirmed', 'Processing', 'Packed'].includes(o.orderStatus)
  ).length;

  const variantStats = useMemo(() => {
    let lowStock = 0;
    let outOfStock = 0;
    const lowAlerts: { code: string; name: string; variant: string; stock: number }[] = [];
    for (const p of db.products) {
      for (const v of p.variants) {
        if (v.stock <= 0) {
          outOfStock++;
          lowAlerts.push({ code: p.code, name: p.name, variant: v.label, stock: v.stock });
        } else if (v.stock <= v.lowStockThreshold) {
          lowStock++;
          lowAlerts.push({ code: p.code, name: p.name, variant: v.label, stock: v.stock });
        }
      }
    }
    return { lowStock, outOfStock, lowAlerts };
  }, [db.products]);

  const activeEmployees = db.employees.filter((e) => e.status === 'Active').length;

  // Sales by Category derived directly from orders + catalogue
  const salesByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of filteredOrders) {
      if (o.orderStatus === 'Cancelled') continue;
      for (const item of o.items) {
        const prod = db.products.find((p) => p.id === item.productId);
        const cat = prod?.categoryName || 'Other';
        map.set(cat, (map.get(cat) || 0) + item.lineTotal);
      }
    }
    return Array.from(map.entries()).map(([category, revenue]) => ({ category, revenue }));
  }, [db.products, filteredOrders]);

  // Orders & Revenue Trend by date
  const orderTrend = useMemo(() => {
    const map = new Map<string, { date: string; revenue: number; orders: number }>();
    for (const o of filteredOrders.slice().reverse()) {
      const d = formatDate(o.createdAt);
      const cur = map.get(d) || { date: d, revenue: 0, orders: 0 };
      cur.revenue += o.orderStatus === 'Cancelled' ? 0 : o.totalAmount;
      cur.orders += 1;
      map.set(d, cur);
    }
    return Array.from(map.values());
  }, [filteredOrders]);

  const statusDistribution = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of filteredOrders) {
      map.set(o.orderStatus, (map.get(o.orderStatus) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [filteredOrders]);

  const bestSelling = useMemo(() => {
    const map = new Map<string, { code: string; name: string; qty: number; revenue: number }>();
    for (const o of filteredOrders) {
      if (o.orderStatus === 'Cancelled') continue;
      for (const item of o.items) {
        const cur = map.get(item.productCode) || {
          code: item.productCode,
          name: item.productName,
          qty: 0,
          revenue: 0,
        };
        cur.qty += item.quantity;
        cur.revenue += item.lineTotal;
        map.set(item.productCode, cur);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [filteredOrders]);

  const kpis = [
    { label: 'Total Demo Revenue', value: formatINR(totalRevenue), tone: 'text-[#171717]' },
    { label: 'Total Orders', value: String(filteredOrders.length), tone: 'text-[#171717]' },
    { label: 'Registered Customers', value: String(db.customers.length), tone: 'text-[#171717]' },
    { label: 'Catalogue Products', value: String(db.products.length), tone: 'text-[#171717]' },
    { label: 'Pending Fulfilment', value: String(pendingOrders), tone: 'text-[#D97706]' },
    { label: 'Low-Stock Variants', value: String(variantStats.lowStock), tone: 'text-[#D97706]' },
    { label: 'Out-of-Stock Variants', value: String(variantStats.outOfStock), tone: 'text-[#DC2626]' },
    { label: 'Active Employees', value: String(activeEmployees), tone: 'text-[#15803D]' },
  ];

  return (
    <DashboardLayout
      role="admin"
      title="Owner Overview"
      breadcrumb="Admin / Dashboard"
      links={ADMIN_SIDEBAR_LINKS}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[#737373]">
            All metrics are dynamically computed from shared demonstration orders, inventory, and catalogue records.
          </p>
          <div className="flex items-center gap-1 p-1 bg-white border border-[#E8E4DC] rounded-md text-xs">
            {(
              [
                { k: 'all', label: 'All Time' },
                { k: '30d', label: '30 Days' },
                { k: '7d', label: '7 Days' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.k}
                type="button"
                onClick={() => setDateRange(opt.k)}
                className={`px-3 py-1 rounded font-medium ${
                  dateRange === opt.k ? 'bg-[#171717] text-white' : 'text-[#737373] hover:text-[#171717]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 8 KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {kpis.map((k) => (
            <div key={k.label} className="bg-white border border-[#E8E4DC] rounded-lg p-4">
              <p className="text-xs text-[#737373]">{k.label}</p>
              <p className={`text-2xl font-semibold tabular-nums mt-1 ${k.tone}`}>{k.value}</p>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#171717]">Revenue & Orders Trend (INR)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orderTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DC" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" name="Revenue (₹)" fill="#C9A34E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#171717]">Sales by Category (INR)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DC" />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="revenue" name="Sales (₹)" fill="#171717" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Status Distribution */}
          <div className="lg:col-span-4 bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#171717]">Order Status Distribution</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusDistribution} dataKey="value" nameKey="name" outerRadius={78} label>
                    {statusDistribution.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Best-Selling & Low Stock */}
          <div className="lg:col-span-4 bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#171717]">Top Selling Products</h2>
            <div className="divide-y divide-[#E8E4DC] text-xs">
              {bestSelling.map((b) => (
                <div key={b.code} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-mono-num text-[#A38139]">{b.code}</span>
                    <p className="font-medium text-[#171717]">{b.name}</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-semibold">{formatINR(b.revenue)}</p>
                    <p className="text-[#737373]">{b.qty} sold</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#171717]">Low / Out of Stock Alerts</h2>
              <Link to="/admin/inventory" className="text-xs font-semibold text-[#E50012] hover:underline">
                Manage
              </Link>
            </div>
            <div className="divide-y divide-[#E8E4DC] text-xs max-h-56 overflow-y-auto">
              {variantStats.lowAlerts.length === 0 ? (
                <p className="text-[#737373] py-4">All variants adequately stocked.</p>
              ) : (
                variantStats.lowAlerts.map((a, i) => (
                  <div key={i} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#171717] truncate">
                        {a.code} · {a.name}
                      </p>
                      <p className="text-[#737373] truncate">{a.variant}</p>
                    </div>
                    <span
                      className={`font-mono-num font-semibold shrink-0 ${
                        a.stock === 0 ? 'text-[#DC2626]' : 'text-[#D97706]'
                      }`}
                    >
                      {a.stock} left
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Recent Orders & Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E8E4DC] flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#171717]">Recent Orders</h2>
              <Link to="/admin/orders" className="text-xs font-semibold text-[#E50012] hover:underline">
                View All
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
                  <tr>
                    <th className="py-2.5 px-4">Order</th>
                    <th className="py-2.5 px-4">Customer</th>
                    <th className="py-2.5 px-4">Amount</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E4DC]">
                  {filteredOrders.slice(0, 5).map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 px-4 font-mono-num font-semibold">
                        <Link to={`/admin/orders/${o.id}`} className="text-[#E50012] hover:underline">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 px-4">{o.customerName}</td>
                      <td className="py-3 px-4 tabular-nums font-semibold">{formatINR(o.totalAmount)}</td>
                      <td className="py-3 px-4">{o.orderStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#171717]">Recent Activity Log</h2>
            <div className="divide-y divide-[#E8E4DC] text-xs max-h-64 overflow-y-auto">
              {db.activityLogs.slice(0, 8).map((log) => (
                <div key={log.id} className="py-2.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-[#171717]">{log.action}</span>
                    <span className="text-[11px] font-mono-num text-[#737373]">{formatDateTime(log.createdAt)}</span>
                  </div>
                  <p className="text-[#737373] mt-0.5">{log.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
