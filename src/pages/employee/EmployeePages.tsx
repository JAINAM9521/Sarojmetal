import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  PackageCheck,
  Truck,
  Package,
  Boxes,
  FileText,
  RotateCcw,
  Bell,
  User,
  CheckCheck,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DashboardLayout, SidebarLinkItem } from '../../components/DashboardLayout';
import { OrderTimeline } from '../../components/OrderTimeline';
import { InvoicePreview } from '../../components/InvoicePreview';
import { formatDate, formatDateTime, formatINR, getProductTotalStock } from '../../utils/format';

export const EMPLOYEE_SIDEBAR_LINKS: SidebarLinkItem[] = [
  { to: '/employee/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  { to: '/employee/orders', label: 'Assigned Orders', icon: <ClipboardList className="w-4 h-4" /> },
  { to: '/employee/packing', label: 'Packing Queue', icon: <PackageCheck className="w-4 h-4" /> },
  { to: '/employee/dispatch', label: 'Dispatch', icon: <Truck className="w-4 h-4" /> },
  { to: '/employee/products', label: 'Products (Read-Only)', icon: <Package className="w-4 h-4" /> },
  { to: '/employee/inventory', label: 'Inventory', icon: <Boxes className="w-4 h-4" /> },
  { to: '/employee/invoices', label: 'Invoices', icon: <FileText className="w-4 h-4" /> },
  { to: '/employee/returns', label: 'Return Requests', icon: <RotateCcw className="w-4 h-4" /> },
  { to: '/employee/notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
  { to: '/employee/profile', label: 'My Profile', icon: <User className="w-4 h-4" /> },
];

export function EmployeeDashboardPage() {
  const { auth, db } = useStore();
  const assigned = db.orders.filter((o) => o.assignedEmployeeId === auth?.userId);
  const toPack = assigned.filter((o) => ['Confirmed', 'Processing'].includes(o.orderStatus));
  const readyDispatch = assigned.filter((o) => o.orderStatus === 'Packed');
  const completed = assigned.filter((o) => o.orderStatus === 'Delivered');
  const lowStockCount = db.products.reduce(
    (cnt, p) => cnt + p.variants.filter((v) => v.stock <= v.lowStockThreshold).length,
    0
  );

  return (
    <DashboardLayout role="employee" title="Employee Operations" breadcrumb="Employee / Dashboard" links={EMPLOYEE_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-4">
            <p className="text-[#737373]">Assigned Orders</p>
            <p className="text-2xl font-semibold tabular-nums mt-1">{assigned.length}</p>
          </div>
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-4">
            <p className="text-[#737373]">Orders to Pack</p>
            <p className="text-2xl font-semibold text-[#D97706] tabular-nums mt-1">{toPack.length}</p>
          </div>
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-4">
            <p className="text-[#737373]">Ready for Dispatch</p>
            <p className="text-2xl font-semibold text-[#E50012] tabular-nums mt-1">{readyDispatch.length}</p>
          </div>
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-4">
            <p className="text-[#737373]">Completed</p>
            <p className="text-2xl font-semibold text-[#15803D] tabular-nums mt-1">{completed.length}</p>
          </div>
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-4">
            <p className="text-[#737373]">Low-Stock Variants</p>
            <p className="text-2xl font-semibold text-[#D97706] tabular-nums mt-1">{lowStockCount}</p>
          </div>
        </div>

        <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E8E4DC] flex items-center justify-between">
            <h2 className="text-sm font-semibold">My Assigned Orders</h2>
            <Link to="/employee/orders" className="text-[#E50012] font-semibold hover:underline">
              View Queue
            </Link>
          </div>
          {assigned.length === 0 ? (
            <p className="p-6 text-[#737373]">No orders currently assigned to you.</p>
          ) : (
            <div className="divide-y divide-[#E8E4DC]">
              {assigned.map((o) => (
                <div key={o.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono-num font-semibold">{o.orderNumber}</p>
                    <p className="text-[#737373]">
                      {o.customerName} · {o.shippingAddress.city} · {o.items.length} item(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">{o.orderStatus}</span>
                    <Link
                      to={`/employee/orders/${o.id}`}
                      className="px-3 py-1.5 rounded bg-[#171717] text-white font-semibold"
                    >
                      Process Order
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export function EmployeeOrdersPage() {
  const { auth, db } = useStore();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const assigned = db.orders.filter((o) => {
    if (o.assignedEmployeeId !== auth?.userId) return false;
    if (status && o.orderStatus !== status) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <DashboardLayout role="employee" title="Assigned Orders" breadcrumb="Employee / Orders" links={EMPLOYEE_SIDEBAR_LINKS}>
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap gap-3">
          <input type="text" placeholder="Search order #..." value={search} onChange={(e) => setSearch(e.target.value)} className="px-3 py-2 bg-white border border-[#E8E4DC] rounded-md w-56" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 bg-white border border-[#E8E4DC] rounded-md">
            <option value="">All Statuses</option>
            {['Confirmed', 'Processing', 'Packed', 'Dispatched', 'Out for Delivery', 'Delivered'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
              <tr>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Delivery City</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4DC]">
              {assigned.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 px-4 font-mono-num font-semibold">{o.orderNumber}</td>
                  <td className="py-3 px-4">{o.shippingAddress.city} ({o.shippingAddress.pincode})</td>
                  <td className="py-3 px-4 tabular-nums">{o.items.length}</td>
                  <td className="py-3 px-4 font-semibold">{o.orderStatus}</td>
                  <td className="py-3 px-4 text-right">
                    <Link to={`/employee/orders/${o.id}`} className="text-[#E50012] font-semibold hover:underline">
                      Open Checklist & Dispatch
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function EmployeeOrderDetailPage() {
  const { id } = useParams();
  const { auth, db, toggleOrderPackingItem, completeOrderPacking, dispatchOrder, updateOrderStatus } = useStore();
  const order = db.orders.find((o) => o.id === id && o.assignedEmployeeId === auth?.userId);
  const emp = db.employees.find((e) => e.id === auth?.userId);

  const [courierName, setCourierName] = useState(order?.shippingInfo?.courierName || 'Mumbai Express Courier (Demo)');
  const [trackingNumber, setTrackingNumber] = useState(order?.shippingInfo?.trackingNumber || `TRK-${Math.floor(10000 + Math.random() * 89000)}`);
  const [trackingUrl, setTrackingUrl] = useState(order?.shippingInfo?.trackingUrl || 'https://example.com/track');
  const [dispatchNotes, setDispatchNotes] = useState(order?.shippingInfo?.dispatchNotes || '');
  const [err, setErr] = useState('');

  if (!order) {
    return (
      <DashboardLayout role="employee" title="Order Unavailable" breadcrumb="Employee / Orders" links={EMPLOYEE_SIDEBAR_LINKS}>
        <p className="text-xs text-[#737373]">This order is not assigned to your employee account.</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="employee" title={`Process ${order.orderNumber}`} breadcrumb="Employee / Order Processing" links={EMPLOYEE_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        {err && <div className="p-3 rounded bg-[#DC2626]/5 text-[#DC2626] border border-[#DC2626]/30">{err}</div>}

        <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-4">
          <div className="flex flex-wrap justify-between gap-2 pb-3 border-b border-[#E8E4DC]">
            <div>
              <p className="font-mono-num font-bold text-sm">{order.orderNumber}</p>
              <p className="text-[#737373]">
                Deliver to: {order.shippingAddress.fullName}, {order.shippingAddress.line1}, {order.shippingAddress.city} — {order.shippingAddress.pincode}
              </p>
            </div>
            <span className="font-semibold text-sm">{order.orderStatus}</span>
          </div>

          <OrderTimeline order={order} />

          {/* Packing Checklist */}
          <div className="space-y-3 pt-4 border-t border-[#E8E4DC]">
            <h2 className="text-sm font-semibold">Packing Verification Checklist</h2>
            <div className="divide-y divide-[#E8E4DC] border border-[#E8E4DC] rounded">
              {order.items.map((item) => (
                <label key={`${item.productId}-${item.variantId}`} className="p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#FAF8F3]">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={Boolean(item.packedVerified)}
                      disabled={!emp?.permissions.canPackOrders || !['Confirmed', 'Processing'].includes(order.orderStatus)}
                      onChange={() => toggleOrderPackingItem(order.id, item.variantId)}
                      className="accent-[#15803D]"
                    />
                    <img src={item.productImage} alt={item.productName} className="w-10 h-10 object-contain border border-[#E8E4DC] rounded p-0.5 bg-white" />
                    <div>
                      <p className="font-semibold">{item.productName}</p>
                      <p className="text-[#737373]">{item.productCode} · {item.variantLabel} · Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className={item.packedVerified ? 'text-[#15803D] font-semibold' : 'text-[#737373]'}>
                    {item.packedVerified ? 'Verified' : 'Pending'}
                  </span>
                </label>
              ))}
            </div>

            {['Confirmed', 'Processing'].includes(order.orderStatus) && emp?.permissions.canPackOrders && (
              <div className="flex gap-2">
                {order.orderStatus === 'Confirmed' && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(order.id, 'Processing', 'Started picking order.')}
                    className="px-4 py-2 rounded border border-[#171717] font-semibold"
                  >
                    Mark Processing
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const res = completeOrderPacking(order.id);
                    if (!res.ok) setErr(res.error || 'Verify all items first.');
                    else setErr('');
                  }}
                  className="px-4 py-2 rounded bg-[#15803D] text-white font-semibold"
                >
                  Complete Packing & Mark Packed
                </button>
              </div>
            )}
          </div>

          {/* Dispatch Form */}
          {order.orderStatus === 'Packed' && emp?.permissions.canDispatchOrders && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = dispatchOrder(order.id, {
                  courierName,
                  trackingNumber,
                  trackingUrl,
                  dispatchDate: new Date().toISOString().slice(0, 10),
                  dispatchNotes,
                });
                if (!res.ok) setErr(res.error || 'Dispatch error');
                else setErr('');
              }}
              className="p-4 rounded bg-[#FAF8F3] border border-[#E8E4DC] space-y-3"
            >
              <h3 className="text-sm font-semibold">Dispatch Shipment</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input type="text" placeholder="Courier Name" value={courierName} onChange={(e) => setCourierName(e.target.value)} required className="px-3 py-2 bg-white border border-[#E8E4DC] rounded" />
                <input type="text" placeholder="Tracking Number" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} required className="px-3 py-2 bg-white border border-[#E8E4DC] rounded font-mono-num" />
                <input type="text" placeholder="Tracking URL" value={trackingUrl} onChange={(e) => setTrackingUrl(e.target.value)} className="px-3 py-2 bg-white border border-[#E8E4DC] rounded" />
              </div>
              <input type="text" placeholder="Dispatch Notes" value={dispatchNotes} onChange={(e) => setDispatchNotes(e.target.value)} className="w-full px-3 py-2 bg-white border border-[#E8E4DC] rounded" />
              <button type="submit" className="px-5 py-2 rounded bg-[#E50012] text-white font-semibold">
                Mark Order as Dispatched
              </button>
            </form>
          )}

          {order.orderStatus === 'Dispatched' && (
            <button
              type="button"
              onClick={() => updateOrderStatus(order.id, 'Out for Delivery', 'Shipment out for final delivery.')}
              className="px-4 py-2 rounded bg-[#171717] text-white font-semibold"
            >
              Mark Out for Delivery
            </button>
          )}
          {order.orderStatus === 'Out for Delivery' && (
            <button
              type="button"
              onClick={() => updateOrderStatus(order.id, 'Delivered', 'Delivered to customer.')}
              className="px-4 py-2 rounded bg-[#15803D] text-white font-semibold"
            >
              Mark Delivered
            </button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export function EmployeePackingOrDispatchPage({ mode }: { mode: 'packing' | 'dispatch' }) {
  const { auth, db } = useStore();
  const list = db.orders.filter((o) => {
    if (o.assignedEmployeeId !== auth?.userId) return false;
    return mode === 'packing'
      ? ['Confirmed', 'Processing'].includes(o.orderStatus)
      : o.orderStatus === 'Packed';
  });

  return (
    <DashboardLayout
      role="employee"
      title={mode === 'packing' ? 'Packing Queue' : 'Ready for Dispatch'}
      breadcrumb={`Employee / ${mode === 'packing' ? 'Packing' : 'Dispatch'}`}
      links={EMPLOYEE_SIDEBAR_LINKS}
    >
      <div className="bg-white border border-[#E8E4DC] rounded-lg divide-y divide-[#E8E4DC] text-xs">
        {list.length === 0 ? (
          <p className="p-8 text-center text-[#737373]">No orders currently in this queue.</p>
        ) : (
          list.map((o) => (
            <div key={o.id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-mono-num font-semibold">{o.orderNumber}</p>
                <p className="text-[#737373]">{o.customerName} · {o.items.length} items · {o.orderStatus}</p>
              </div>
              <Link to={`/employee/orders/${o.id}`} className="px-4 py-2 rounded bg-[#171717] text-white font-semibold">
                {mode === 'packing' ? 'Verify & Pack' : 'Enter Tracking & Dispatch'}
              </Link>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}

export function EmployeeProductsPage() {
  const { db } = useStore();
  return (
    <DashboardLayout role="employee" title="Catalogue Reference (Read-Only)" breadcrumb="Employee / Products" links={EMPLOYEE_SIDEBAR_LINKS}>
      <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden text-xs">
        <div className="px-4 py-3 bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
          Employees can inspect catalogue specifications and stock levels. Selling prices can only be modified by the Admin.
        </div>
        <table className="w-full text-left">
          <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
            <tr>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Product</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Total Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E4DC]">
            {db.products.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4 font-mono-num text-[#A38139]">{p.code}</td>
                <td className="py-3 px-4 font-semibold">{p.name}</td>
                <td className="py-3 px-4 text-[#737373]">{p.categoryName}</td>
                <td className="py-3 px-4 tabular-nums font-semibold">{getProductTotalStock(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function EmployeeInventoryPage() {
  const { db, adjustStock } = useStore();
  const [deltaMap, setDeltaMap] = useState<Record<string, number>>({});
  const [reasonMap, setReasonMap] = useState<Record<string, string>>({});

  return (
    <DashboardLayout role="employee" title="Inventory Updates" breadcrumb="Employee / Inventory" links={EMPLOYEE_SIDEBAR_LINKS}>
      <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden text-xs">
        <table className="w-full text-left">
          <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
            <tr>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Product & Variant</th>
              <th className="py-3 px-4">Available</th>
              <th className="py-3 px-4">Adjust (+/-) & Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E4DC]">
            {db.products.flatMap((p) =>
              p.variants.map((v) => {
                const key = `${p.id}-${v.id}`;
                return (
                  <tr key={key}>
                    <td className="py-3 px-4 font-mono-num text-[#A38139]">{p.code}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-[#737373]">{v.label}</p>
                    </td>
                    <td className="py-3 px-4 font-mono-num font-semibold">{v.stock}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={deltaMap[key] ?? 1}
                          onChange={(e) => setDeltaMap((m) => ({ ...m, [key]: Number(e.target.value) }))}
                          className="w-16 px-2 py-1 border border-[#E8E4DC] rounded"
                        />
                        <input
                          type="text"
                          placeholder="Reason"
                          value={reasonMap[key] || ''}
                          onChange={(e) => setReasonMap((m) => ({ ...m, [key]: e.target.value }))}
                          className="w-36 px-2 py-1 border border-[#E8E4DC] rounded"
                        />
                        <button
                          type="button"
                          onClick={() => adjustStock(p.id, v.id, deltaMap[key] ?? 1, reasonMap[key] || 'Employee stock count')}
                          className="px-3 py-1 rounded bg-[#171717] text-white font-semibold"
                        >
                          Update
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}

export function EmployeeInvoicesPage() {
  const { db } = useStore();
  const [selectedId, setSelectedId] = useState(db.invoices[0]?.id || '');
  const active = db.invoices.find((i) => i.id === selectedId) || db.invoices[0];

  return (
    <DashboardLayout role="employee" title="Invoices (View & Print)" breadcrumb="Employee / Invoices" links={EMPLOYEE_SIDEBAR_LINKS}>
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap gap-2 no-print">
          {db.invoices.map((inv) => (
            <button
              key={inv.id}
              type="button"
              onClick={() => setSelectedId(inv.id)}
              className={`px-3 py-1.5 rounded border font-mono-num ${
                active?.id === inv.id ? 'bg-[#171717] text-white border-[#171717]' : 'bg-white border-[#E8E4DC]'
              }`}
            >
              {inv.invoiceNumber}
            </button>
          ))}
        </div>
        {active && <InvoicePreview invoice={active} />}
      </div>
    </DashboardLayout>
  );
}

export function EmployeeReturnsPage() {
  const { db, employeeUpdateReturn } = useStore();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [received, setReceived] = useState<Record<string, boolean>>({});

  return (
    <DashboardLayout role="employee" title="Return Requests (Inspection)" breadcrumb="Employee / Returns" links={EMPLOYEE_SIDEBAR_LINKS}>
      <div className="space-y-4 text-xs">
        <div className="p-3 rounded bg-[#FAF8F3] border border-[#E8E4DC] text-[#737373]">
          Employees record received items and operational notes, then forward requests to the Admin for refund approval.
        </div>
        {db.returns.map((r) => (
          <div key={r.id} className="bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
            <div className="flex justify-between">
              <div>
                <p className="font-semibold text-sm">{r.type} · <span className="font-mono-num">{r.orderNumber}</span></p>
                <p className="text-[#737373]">Reason: {r.reason}</p>
              </div>
              <span className="font-semibold">{r.status}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#E8E4DC]">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={received[r.id] ?? Boolean(r.itemsReceived)}
                  onChange={(e) => setReceived((m) => ({ ...m, [r.id]: e.target.checked }))}
                />
                <span>Items Physically Received</span>
              </label>
              <input
                type="text"
                placeholder="Operational inspection notes..."
                value={notes[r.id] ?? r.employeeNotes ?? ''}
                onChange={(e) => setNotes((m) => ({ ...m, [r.id]: e.target.value }))}
                className="flex-1 min-w-48 px-3 py-1.5 border border-[#E8E4DC] rounded"
              />
              <button
                type="button"
                onClick={() =>
                  employeeUpdateReturn(r.id, {
                    itemsReceived: received[r.id] ?? Boolean(r.itemsReceived),
                    employeeNotes: notes[r.id] || 'Checked by employee.',
                  })
                }
                className="px-4 py-1.5 rounded bg-[#171717] text-white font-semibold"
              >
                Forward to Admin
              </button>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

export function EmployeeNotificationsPage() {
  const { auth, db, markNotificationRead, markAllNotificationsRead } = useStore();
  const notifs = db.notifications.filter(
    (n) => n.targetRole === 'employee' && (!n.targetUserId || n.targetUserId === auth?.userId)
  );

  return (
    <DashboardLayout role="employee" title="Notifications" breadcrumb="Employee / Notifications" links={EMPLOYEE_SIDEBAR_LINKS}>
      <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden text-xs">
        <div className="px-5 py-3 bg-[#FAF8F3] border-b border-[#E8E4DC] flex justify-between">
          <span className="font-semibold">{notifs.length} Alerts</span>
          <button type="button" onClick={() => markAllNotificationsRead('employee', auth?.userId)} className="inline-flex items-center gap-1 text-[#E50012] font-semibold">
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
        </div>
        <div className="divide-y divide-[#E8E4DC]">
          {notifs.map((n) => (
            <div key={n.id} onClick={() => markNotificationRead(n.id)} className={`p-4 cursor-pointer ${!n.isRead ? 'bg-[#FAF8F3]' : ''}`}>
              <div className="flex justify-between">
                <span className="font-semibold">{n.title}</span>
                <span className="font-mono-num text-[#737373]">{formatDateTime(n.createdAt)}</span>
              </div>
              <p className="text-[#737373] mt-0.5">{n.message}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

export function EmployeeProfilePage() {
  const { auth, db, showToast } = useStore();
  const emp = db.employees.find((e) => e.id === auth?.userId);
  const [newPass, setNewPass] = useState('');

  return (
    <DashboardLayout role="employee" title="My Profile" breadcrumb="Employee / Profile" links={EMPLOYEE_SIDEBAR_LINKS}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-2">
          <h2 className="text-base font-semibold">Employee Details</h2>
          <p><strong>Name:</strong> {emp?.fullName || auth?.name}</p>
          <p><strong>Employee ID:</strong> {emp?.employeeCode}</p>
          <p><strong>Designation:</strong> {emp?.designation}</p>
          <p><strong>Email:</strong> {emp?.email}</p>
          <div className="pt-3 border-t border-[#E8E4DC]">
            <p className="font-semibold mb-1">Assigned Permissions</p>
            {emp && Object.entries(emp.permissions).map(([k, v]) => (
              <p key={k} className={v ? 'text-[#15803D]' : 'text-[#737373]'}>
                {k}: {v ? 'Allowed' : 'Restricted'}
              </p>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (newPass.length < 6) return;
            setNewPass('');
            showToast('Employee password updated (Demo).');
          }}
          className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-3"
        >
          <h2 className="text-base font-semibold">Password Change Demonstration</h2>
          <input type="password" placeholder="New Demo Password (min 6 chars)" value={newPass} onChange={(e) => setNewPass(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          <button type="submit" className="px-4 py-2 rounded-md bg-[#171717] text-white font-semibold">Update Password (Demo)</button>
        </form>
      </div>
    </DashboardLayout>
  );
}
