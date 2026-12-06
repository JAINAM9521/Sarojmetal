import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from './adminNav';
import { OrderTimeline } from '../../components/OrderTimeline';
import { InvoicePreview } from '../../components/InvoicePreview';
import { ALLOWED_STATUS_TRANSITIONS, formatDate, formatINR } from '../../utils/format';
import { OrderStatus } from '../../types';

export function AdminOrdersPage() {
  const { db } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = db.orders.filter((o) => {
    if (statusFilter && o.orderStatus !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return o.orderNumber.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <DashboardLayout role="admin" title="Orders" breadcrumb="Admin / Orders" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search order # or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 bg-white border border-[#E8E4DC] rounded-md w-60"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-[#E8E4DC] rounded-md"
          >
            <option value="">All Statuses</option>
            {['Order Placed', 'Confirmed', 'Processing', 'Packed', 'Dispatched', 'Out for Delivery', 'Delivered', 'Cancelled'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Assigned</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E4DC]">
                {filtered.map((o) => {
                  const emp = db.employees.find((e) => e.id === o.assignedEmployeeId);
                  return (
                    <tr key={o.id} className="hover:bg-[#FAF8F3]/60">
                      <td className="py-3 px-4 font-mono-num font-semibold">{o.orderNumber}</td>
                      <td className="py-3 px-4">{o.customerName}</td>
                      <td className="py-3 px-4 text-[#737373]">{formatDate(o.createdAt)}</td>
                      <td className="py-3 px-4 tabular-nums">{o.items.length}</td>
                      <td className="py-3 px-4 tabular-nums font-semibold">{formatINR(o.totalAmount)}</td>
                      <td className="py-3 px-4">{o.paymentStatus}</td>
                      <td className="py-3 px-4 font-semibold">{o.orderStatus}</td>
                      <td className="py-3 px-4 text-[#737373]">{emp ? emp.fullName : 'Unassigned'}</td>
                      <td className="py-3 px-4 text-right">
                        <Link to={`/admin/orders/${o.id}`} className="text-[#E50012] font-semibold hover:underline">
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const { db, assignOrderEmployee, updateOrderStatus, recordManualRefund, markCodCollected } = useStore();
  const [selectedEmp, setSelectedEmp] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [showInvoice, setShowInvoice] = useState(false);

  const order = db.orders.find((o) => o.id === id);
  const invoice = db.invoices.find((i) => i.orderId === id);

  if (!order) {
    return (
      <DashboardLayout role="admin" title="Order Not Found" breadcrumb="Admin / Orders" links={ADMIN_SIDEBAR_LINKS}>
        <p className="text-xs text-[#737373]">Order record not found.</p>
      </DashboardLayout>
    );
  }

  const nextStatuses = ALLOWED_STATUS_TRANSITIONS[order.orderStatus];

  return (
    <DashboardLayout role="admin" title={`Order ${order.orderNumber}`} breadcrumb="Admin / Orders / Detail" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E8E4DC]">
              <div>
                <h2 className="font-mono-num text-base font-bold">{order.orderNumber}</h2>
                <p className="text-[#737373]">
                  {order.customerName} · {order.customerEmail} · {order.customerPhone}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {invoice && (
                  <button type="button" onClick={() => setShowInvoice((v) => !v)} className="px-3 py-1.5 rounded border border-[#171717] font-semibold">
                    {showInvoice ? 'Hide Invoice' : 'View / Print Invoice'}
                  </button>
                )}
                {order.paymentMethod === 'COD' && order.paymentStatus === 'COD Pending' && (
                  <button type="button" onClick={() => markCodCollected(order.id)} className="px-3 py-1.5 rounded bg-[#15803D] text-white font-semibold">
                    Mark COD Collected
                  </button>
                )}
                {order.paymentStatus === 'Paid' && (
                  <button type="button" onClick={() => recordManualRefund(order.id)} className="px-3 py-1.5 rounded border border-[#DC2626] text-[#DC2626] font-semibold">
                    Record Manual Refund (Sim)
                  </button>
                )}
              </div>
            </div>

            <OrderTimeline order={order} />

            <div className="border border-[#E8E4DC] rounded-md divide-y divide-[#E8E4DC]">
              {order.items.map((item) => (
                <div key={`${item.productId}-${item.variantId}`} className="p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={item.productImage} alt={item.productName} className="w-10 h-10 object-contain border border-[#E8E4DC] rounded p-0.5 bg-white" />
                    <div>
                      <p className="font-semibold">{item.productName}</p>
                      <p className="text-[#737373]">{item.productCode} · {item.variantLabel} × {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-semibold tabular-nums">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            {/* Assign Employee */}
            <div className="bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
              <h3 className="font-semibold text-sm">Assign Fulfilment Employee</h3>
              <select
                value={selectedEmp || order.assignedEmployeeId || ''}
                onChange={(e) => setSelectedEmp(e.target.value)}
                className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md"
              >
                <option value="">Select Employee...</option>
                {db.employees.filter((e) => e.status === 'Active').map((e) => (
                  <option key={e.id} value={e.id}>{e.fullName} ({e.employeeCode})</option>
                ))}
              </select>
              <button
                type="button"
                disabled={!selectedEmp && !order.assignedEmployeeId}
                onClick={() => assignOrderEmployee(order.id, selectedEmp || order.assignedEmployeeId!)}
                className="w-full py-2 rounded-md bg-[#171717] text-white font-semibold"
              >
                Confirm & Assign Employee
              </button>
            </div>

            {/* Update Status */}
            <div className="bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
              <h3 className="font-semibold text-sm">Status Transitions</h3>
              <p className="text-[#737373]">Current: <strong className="text-[#171717]">{order.orderStatus}</strong></p>
              <input
                type="text"
                placeholder="Optional transition note..."
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md"
              />
              {nextStatuses.length === 0 ? (
                <p className="text-[#737373]">No further status transitions available.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {nextStatuses.map((ns: OrderStatus) => (
                    <button
                      key={ns}
                      type="button"
                      onClick={() => {
                        updateOrderStatus(order.id, ns, statusNote || undefined);
                        setStatusNote('');
                      }}
                      className={`px-3 py-1.5 rounded font-semibold ${
                        ns === 'Cancelled' ? 'bg-[#DC2626] text-white' : 'bg-[#E50012] text-white'
                      }`}
                    >
                      Mark {ns}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Delivery Address */}
            <div className="bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-1.5">
              <h3 className="font-semibold text-sm mb-1">Shipping Address</h3>
              <p>{order.shippingAddress.fullName}</p>
              <p className="text-[#737373]">{order.shippingAddress.line1}</p>
              <p className="text-[#737373]">{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
              <p className="text-[#737373]">Phone: {order.shippingAddress.phone}</p>
            </div>
          </div>
        </div>

        {showInvoice && invoice && <InvoicePreview invoice={invoice} />}
      </div>
    </DashboardLayout>
  );
}

export function AdminEmployeesPage() {
  const { db, addEmployee, updateEmployee } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [designation, setDesignation] = useState('Fulfilment Associate');
  const [err, setErr] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addEmployee({
      employeeCode: `EMP-${100 + db.employees.length + 1}`,
      fullName: name,
      email,
      phone,
      designation,
      status: 'Active',
      permissions: {
        canUpdateStock: true,
        canPackOrders: true,
        canDispatchOrders: true,
        canViewInvoices: true,
        canHandleReturns: false,
      },
    });
    if (!res.ok) setErr(res.error || 'Could not create employee.');
    else {
      setErr('');
      setName('');
      setEmail('');
      setPhone('');
    }
  };

  return (
    <DashboardLayout role="admin" title="Employee Management" breadcrumb="Admin / Employees" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        <form onSubmit={handleAdd} className="bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
          <h2 className="font-semibold text-sm">Add Employee Account (Demo)</h2>
          {err && <p className="text-[#DC2626]">{err}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
            <input type="tel" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} required className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
            <input type="text" placeholder="Designation" value={designation} onChange={(e) => setDesignation(e.target.value)} className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-md bg-[#E50012] text-white font-semibold">Create Employee</button>
        </form>

        <div className="space-y-4">
          {db.employees.map((emp) => {
            const assignedCount = db.orders.filter((o) => o.assignedEmployeeId === emp.id).length;
            return (
              <div key={emp.id} className="bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-sm text-[#171717]">
                      {emp.fullName} <span className="font-mono-num text-xs text-[#A38139]">({emp.employeeCode})</span>
                    </p>
                    <p className="text-[#737373]">{emp.designation} · {emp.email} · {emp.phone} · {assignedCount} assigned orders</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateEmployee(emp.id, { status: emp.status === 'Active' ? 'Inactive' : 'Active' })}
                    className={`px-3 py-1 rounded border font-semibold ${
                      emp.status === 'Active' ? 'border-[#15803D] text-[#15803D]' : 'border-[#DC2626] text-[#DC2626]'
                    }`}
                  >
                    {emp.status}
                  </button>
                </div>
                <div className="flex flex-wrap gap-4 pt-3 border-t border-[#E8E4DC]">
                  {(
                    [
                      ['canUpdateStock', 'Update Inventory'],
                      ['canPackOrders', 'Pack Orders'],
                      ['canDispatchOrders', 'Dispatch Orders'],
                      ['canViewInvoices', 'View Invoices'],
                      ['canHandleReturns', 'Handle Returns'],
                    ] as const
                  ).map(([permKey, label]) => (
                    <label key={permKey} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={emp.permissions[permKey]}
                        onChange={(e) =>
                          updateEmployee(emp.id, {
                            permissions: { ...emp.permissions, [permKey]: e.target.checked },
                          })
                        }
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}

export function AdminCustomersPage() {
  const { db } = useStore();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(db.customers[0]?.id || '');

  const filtered = db.customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return c.fullName.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
  });
  const activeCustomer = db.customers.find((c) => c.id === selectedId) || filtered[0];

  return (
    <DashboardLayout role="admin" title="Customers" breadcrumb="Admin / Customers" links={ADMIN_SIDEBAR_LINKS}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
        <div className="lg:col-span-5 bg-white border border-[#E8E4DC] rounded-lg p-4 space-y-3">
          <input
            type="text"
            placeholder="Search customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md"
          />
          <div className="divide-y divide-[#E8E4DC]">
            {filtered.map((c) => {
              const orders = db.orders.filter((o) => o.customerId === c.id);
              const spent = orders.reduce((s, o) => s + o.totalAmount, 0);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full text-left py-3 px-2 rounded hover:bg-[#FAF8F3] flex justify-between ${
                    activeCustomer?.id === c.id ? 'bg-[#FAF8F3]' : ''
                  }`}
                >
                  <div>
                    <p className="font-semibold text-[#171717]">{c.fullName}</p>
                    <p className="text-[#737373]">{c.email}</p>
                  </div>
                  <div className="text-right tabular-nums">
                    <p className="font-semibold">{formatINR(spent)}</p>
                    <p className="text-[#737373]">{orders.length} orders</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-4">
          {activeCustomer ? (
            <>
              <div>
                <h2 className="text-base font-semibold text-[#171717]">{activeCustomer.fullName}</h2>
                <p className="text-[#737373]">{activeCustomer.email} · {activeCustomer.phone} · {activeCustomer.status}</p>
              </div>
              <div>
                <p className="font-semibold mb-2">Saved Addresses ({activeCustomer.addresses.length})</p>
                {activeCustomer.addresses.map((a) => (
                  <p key={a.id} className="text-[#737373] mb-1">
                    <strong>{a.label}:</strong> {a.line1}, {a.city}, {a.state} - {a.pincode}
                  </p>
                ))}
              </div>
              <div>
                <p className="font-semibold mb-2">Order History</p>
                <div className="divide-y divide-[#E8E4DC] border border-[#E8E4DC] rounded">
                  {db.orders.filter((o) => o.customerId === activeCustomer.id).map((o) => (
                    <div key={o.id} className="p-3 flex justify-between">
                      <span className="font-mono-num">{o.orderNumber} ({o.orderStatus})</span>
                      <span className="font-semibold tabular-nums">{formatINR(o.totalAmount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="text-[#737373]">Select a customer to view details.</p>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export function AdminPaymentsPage() {
  const { db } = useStore();
  return (
    <DashboardLayout role="admin" title="Simulated Payments" breadcrumb="Admin / Payments" links={ADMIN_SIDEBAR_LINKS}>
      <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
              <tr>
                <th className="py-3 px-4">Transaction ID</th>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4DC]">
              {db.payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-mono-num">{p.transactionId}</td>
                  <td className="py-3 px-4 font-mono-num">{p.orderNumber}</td>
                  <td className="py-3 px-4">{p.customerName}</td>
                  <td className="py-3 px-4">{p.method}</td>
                  <td className="py-3 px-4 tabular-nums font-semibold">{formatINR(p.amount)}</td>
                  <td className="py-3 px-4 font-semibold">{p.status}</td>
                  <td className="py-3 px-4 text-[#737373]">{formatDate(p.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function AdminInvoicesPage() {
  const { db } = useStore();
  const [selectedId, setSelectedId] = useState(db.invoices[0]?.id || '');
  const active = db.invoices.find((i) => i.id === selectedId) || db.invoices[0];

  return (
    <DashboardLayout role="admin" title="Invoices" breadcrumb="Admin / Invoices" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        <div className="flex flex-wrap gap-2 no-print">
          {db.invoices.map((inv) => (
            <button
              key={inv.id}
              type="button"
              onClick={() => setSelectedId(inv.id)}
              className={`px-3.5 py-2 rounded-md border font-mono-num ${
                active?.id === inv.id ? 'bg-[#171717] text-white border-[#171717]' : 'bg-white border-[#E8E4DC]'
              }`}
            >
              {inv.invoiceNumber} — {inv.customerName}
            </button>
          ))}
        </div>
        {active && <InvoicePreview invoice={active} />}
      </div>
    </DashboardLayout>
  );
}

export function AdminShippingPage() {
  const { db, updateBusinessSettings } = useStore();
  const [stdCharge, setStdCharge] = useState(db.business.standardShippingCharge);
  const [expCharge, setExpCharge] = useState(db.business.expressShippingCharge);
  const [freeThresh, setFreeThresh] = useState(db.business.freeShippingThreshold);

  return (
    <DashboardLayout role="admin" title="Shipping Configuration & Tracking" breadcrumb="Admin / Shipping" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateBusinessSettings({
              standardShippingCharge: stdCharge,
              expressShippingCharge: expCharge,
              freeShippingThreshold: freeThresh,
            });
          }}
          className="bg-white border border-[#E8E4DC] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
        >
          <div>
            <label className="block font-medium mb-1">Standard Shipping (₹)</label>
            <input type="number" value={stdCharge} onChange={(e) => setStdCharge(Number(e.target.value))} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Express Shipping (₹)</label>
            <input type="number" value={expCharge} onChange={(e) => setExpCharge(Number(e.target.value))} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Complimentary Threshold (₹)</label>
            <input type="number" value={freeThresh} onChange={(e) => setFreeThresh(Number(e.target.value))} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-md bg-[#171717] text-white font-semibold">
            Save Shipping Rates
          </button>
        </form>

        <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
              <tr>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Courier</th>
                <th className="py-3 px-4">Tracking #</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4DC]">
              {db.orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 px-4 font-mono-num font-semibold">{o.orderNumber}</td>
                  <td className="py-3 px-4">{o.shippingMethod}</td>
                  <td className="py-3 px-4">{o.shippingInfo?.courierName || 'Pending Dispatch'}</td>
                  <td className="py-3 px-4 font-mono-num">{o.shippingInfo?.trackingNumber || '—'}</td>
                  <td className="py-3 px-4">{o.orderStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
