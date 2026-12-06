import React, { useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Heart,
  MapPin,
  FileText,
  RotateCcw,
  Bell,
  User,
  LogOut,
  CheckCheck,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StorefrontLayout } from '../../components/StorefrontLayout';
import { ProductCard } from '../../components/ProductCard';
import { OrderTimeline } from '../../components/OrderTimeline';
import { InvoicePreview } from '../../components/InvoicePreview';
import { formatDate, formatDateTime, formatINR } from '../../utils/format';

function AccountShell({ title, children }: { title: string; children: React.ReactNode }) {
  const { auth, logout } = useStore();
  const navigate = useNavigate();

  const navItems = [
    { to: '/account', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    { to: '/account/orders', label: 'My Orders & Tracking', icon: <Package className="w-4 h-4" /> },
    { to: '/account/wishlist', label: 'Wishlist', icon: <Heart className="w-4 h-4" /> },
    { to: '/account/addresses', label: 'Saved Addresses', icon: <MapPin className="w-4 h-4" /> },
    { to: '/account/invoices', label: 'Invoices', icon: <FileText className="w-4 h-4" /> },
    { to: '/account/returns', label: 'Returns & Cancellations', icon: <RotateCcw className="w-4 h-4" /> },
    { to: '/account/notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { to: '/account/profile', label: 'Profile & Password', icon: <User className="w-4 h-4" /> },
  ];

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 pb-4 border-b border-[#E8E4DC] flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#A38139] font-semibold">
              Customer Account Panel
            </p>
            <h1 className="font-display text-3xl font-semibold text-[#171717] mt-0.5">{title}</h1>
          </div>
          <p className="text-xs text-[#737373]">
            Signed in as <strong className="text-[#171717]">{auth?.name}</strong>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-3 bg-white border border-[#E8E4DC] rounded-lg p-3 space-y-1 no-print">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#171717] text-white'
                      : 'text-[#737373] hover:bg-[#FAF8F3] hover:text-[#171717]'
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-medium text-[#DC2626] hover:bg-[#DC2626]/5"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </aside>

          <div className="lg:col-span-9 space-y-6">{children}</div>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function AccountOverviewPage() {
  const { auth, db, wishlist } = useStore();
  const myOrders = db.orders.filter((o) => o.customerId === auth?.userId);
  const activeOrders = myOrders.filter((o) => !['Delivered', 'Cancelled'].includes(o.orderStatus));
  const deliveredOrders = myOrders.filter((o) => o.orderStatus === 'Delivered');
  const recommended = db.products.filter((p) => p.isActive && p.isFeatured).slice(0, 3);

  return (
    <AccountShell title={`Welcome, ${auth?.name}`}>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-4">
          <p className="text-xs text-[#737373]">Total Orders</p>
          <p className="text-2xl font-semibold text-[#171717] tabular-nums mt-1">{myOrders.length}</p>
        </div>
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-4">
          <p className="text-xs text-[#737373]">Active Orders</p>
          <p className="text-2xl font-semibold text-[#D97706] tabular-nums mt-1">{activeOrders.length}</p>
        </div>
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-4">
          <p className="text-xs text-[#737373]">Delivered</p>
          <p className="text-2xl font-semibold text-[#15803D] tabular-nums mt-1">{deliveredOrders.length}</p>
        </div>
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-4">
          <p className="text-xs text-[#737373]">Wishlist Items</p>
          <p className="text-2xl font-semibold text-[#E50012] tabular-nums mt-1">{wishlist.length}</p>
        </div>
      </div>

      <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E8E4DC] flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Recent Orders</h2>
          <Link to="/account/orders" className="text-xs font-semibold text-[#E50012] hover:underline">
            View All Orders
          </Link>
        </div>
        {myOrders.length === 0 ? (
          <p className="p-6 text-xs text-[#737373]">No orders placed yet.</p>
        ) : (
          <div className="divide-y divide-[#E8E4DC]">
            {myOrders.slice(0, 4).map((o) => (
              <div key={o.id} className="p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <p className="font-mono-num font-semibold text-[#171717]">{o.orderNumber}</p>
                  <p className="text-[#737373] mt-0.5">
                    {formatDate(o.createdAt)} · {o.items.length} item(s) · {o.orderStatus}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-sm tabular-nums">{formatINR(o.totalAmount)}</span>
                  <Link
                    to={`/account/orders/${o.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#171717] font-semibold hover:bg-[#FAF8F3]"
                  >
                    Track / Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold">Recommended Kitchenware</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {recommended.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </AccountShell>
  );
}

export function AccountOrdersPage() {
  const { auth, db } = useStore();
  const myOrders = db.orders.filter((o) => o.customerId === auth?.userId);

  return (
    <AccountShell title="My Orders & Tracking">
      <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
        {myOrders.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-[#737373]">You have not placed any demonstration orders yet.</p>
            <Link to="/shop" className="inline-flex px-4 py-2 rounded-md bg-[#E50012] text-white text-xs font-semibold">
              Explore Catalogue
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Order ID</th>
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Items</th>
                  <th className="py-3 px-4 font-semibold">Total</th>
                  <th className="py-3 px-4 font-semibold">Payment</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E4DC]">
                {myOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FAF8F3]/60">
                    <td className="py-3.5 px-4 font-mono-num font-semibold">{o.orderNumber}</td>
                    <td className="py-3.5 px-4 text-[#737373]">{formatDate(o.createdAt)}</td>
                    <td className="py-3.5 px-4">{o.items.map((i) => i.productName).join(', ')}</td>
                    <td className="py-3.5 px-4 font-semibold tabular-nums">{formatINR(o.totalAmount)}</td>
                    <td className="py-3.5 px-4">{o.paymentStatus}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#171717]">{o.orderStatus}</td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/account/orders/${o.id}`}
                        className="text-[#E50012] font-semibold hover:underline"
                      >
                        Track & Invoice
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AccountShell>
  );
}

export function AccountOrderDetailPage() {
  const { id } = useParams();
  const { auth, db, submitReturnRequest } = useStore();
  const [reqType, setReqType] = useState<'Return' | 'Cancellation'>('Return');
  const [reason, setReason] = useState('');
  const [showInvoice, setShowInvoice] = useState(false);

  const order = db.orders.find((o) => o.id === id && o.customerId === auth?.userId);
  const invoice = db.invoices.find((inv) => inv.orderId === id);
  const existingReq = db.returns.find((r) => r.orderId === id);

  if (!order) {
    return (
      <AccountShell title="Order Not Found">
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-8 text-center text-xs space-y-3">
          <p className="text-[#737373]">We could not find this order in your account.</p>
          <Link to="/account/orders" className="text-[#E50012] font-semibold hover:underline">
            Back to My Orders
          </Link>
        </div>
      </AccountShell>
    );
  }

  const canCancel = ['Order Placed', 'Confirmed', 'Processing'].includes(order.orderStatus);
  const canReturn = order.orderStatus === 'Delivered';

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    submitReturnRequest({
      orderId: order.id,
      type: canCancel ? 'Cancellation' : reqType,
      reason,
    });
    setReason('');
  };

  return (
    <AccountShell title={`Order ${order.orderNumber}`}>
      <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E8E4DC] text-xs">
          <div>
            <p className="font-mono-num text-sm font-semibold text-[#171717]">{order.orderNumber}</p>
            <p className="text-[#737373] mt-0.5">
              Placed on {formatDateTime(order.createdAt)} · {order.paymentMethod} ({order.paymentStatus})
            </p>
          </div>
          <div className="flex items-center gap-3">
            {invoice && (
              <button
                type="button"
                onClick={() => setShowInvoice((v) => !v)}
                className="px-4 py-2 rounded-md border border-[#171717] font-semibold hover:bg-[#FAF8F3]"
              >
                {showInvoice ? 'Hide Invoice' : 'View / Print Invoice'}
              </button>
            )}
          </div>
        </div>

        <OrderTimeline order={order} />

        <div className="divide-y divide-[#E8E4DC] border border-[#E8E4DC] rounded-md text-xs">
          {order.items.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img src={item.productImage} alt={item.productName} className="w-12 h-10 object-contain border border-[#E8E4DC] rounded p-1 bg-white" />
                <div>
                  <p className="font-semibold text-[#171717]">{item.productName}</p>
                  <p className="text-[#737373]">
                    {item.productCode} · {item.variantLabel} × {item.quantity}
                  </p>
                </div>
              </div>
              <span className="font-semibold tabular-nums">{formatINR(item.lineTotal)}</span>
            </div>
          ))}
        </div>

        {/* Return / Cancellation Section */}
        <div className="pt-4 border-t border-[#E8E4DC]">
          {existingReq ? (
            <div className="p-4 rounded-md bg-[#FAF8F3] border border-[#E8E4DC] text-xs space-y-1">
              <p className="font-semibold text-[#171717]">
                {existingReq.type} Request Status: {existingReq.status}
              </p>
              <p className="text-[#737373]">Reason: {existingReq.reason}</p>
              {existingReq.adminNotes && (
                <p className="text-[#171717]">Admin Note: {existingReq.adminNotes}</p>
              )}
            </div>
          ) : (canCancel || canReturn) && (
            <form onSubmit={handleSubmitRequest} className="space-y-3 text-xs bg-[#FAF8F3] p-4 rounded-md border border-[#E8E4DC]">
              <p className="font-semibold text-[#171717]">
                Request {canCancel ? 'Order Cancellation' : 'Return'} (Simulated)
              </p>
              <textarea
                rows={2}
                required
                value={reason}
                onChange={(e) => {
                  setReqType(canCancel ? 'Cancellation' : 'Return');
                  setReason(e.target.value);
                }}
                placeholder={`Reason for ${canCancel ? 'cancellation' : 'return'}...`}
                className="w-full px-3 py-2 border border-[#E8E4DC] rounded bg-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded bg-[#171717] text-white font-semibold hover:bg-[#2c2c2c]"
              >
                Submit {canCancel ? 'Cancellation' : 'Return'} Request
              </button>
            </form>
          )}
        </div>
      </div>

      {showInvoice && invoice && <InvoicePreview invoice={invoice} />}
    </AccountShell>
  );
}

export function AccountWishlistPage() {
  const { db, wishlist } = useStore();
  const items = db.products.filter((p) => p.isActive && wishlist.includes(p.id));

  return (
    <AccountShell title="Saved Wishlist">
      {items.length === 0 ? (
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-12 text-center space-y-3 text-xs">
          <p className="text-[#737373]">Your wishlist has no saved items yet.</p>
          <Link to="/shop" className="inline-flex px-4 py-2 rounded-md bg-[#E50012] text-white font-semibold">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </AccountShell>
  );
}

export function AccountAddressesPage() {
  const { auth, db, addCustomerAddress, deleteCustomerAddress, setDefaultAddress } = useStore();
  const customer = db.customers.find((c) => c.id === auth?.userId);
  const [label, setLabel] = useState('');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('Mumbai');
  const [stateName, setStateName] = useState('Maharashtra');
  const [pincode, setPincode] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !line1.trim() || !pincode.trim()) return;
    addCustomerAddress(customer.id, {
      label: label || 'Home',
      fullName: customer.fullName,
      phone: customer.phone,
      line1,
      city,
      state: stateName,
      pincode,
      country: 'India',
      isDefault: customer.addresses.length === 0,
    });
    setLabel('');
    setLine1('');
    setPincode('');
  };

  return (
    <AccountShell title="Saved Addresses">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {customer?.addresses.map((addr) => (
          <div key={addr.id} className="bg-white border border-[#E8E4DC] rounded-lg p-5 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#171717]">
                {addr.label} {addr.isDefault && '· Default'}
              </span>
              <button
                type="button"
                onClick={() => deleteCustomerAddress(customer.id, addr.id)}
                className="text-[#DC2626] hover:underline"
                aria-label="Delete address"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[#737373]">
              {addr.fullName} · {addr.phone}
              <br />
              {addr.line1}, {addr.city}, {addr.state} — {addr.pincode}
            </p>
            {!addr.isDefault && (
              <button
                type="button"
                onClick={() => setDefaultAddress(customer.id, addr.id)}
                className="text-[#E50012] font-semibold hover:underline"
              >
                Set as Default
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-4 text-xs">
        <h2 className="font-display text-lg font-semibold">Add New Address</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input type="text" placeholder="Label (Home / Office)" value={label} onChange={(e) => setLabel(e.target.value)} className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
          <input type="text" placeholder="PIN Code (6 digits)" value={pincode} onChange={(e) => setPincode(e.target.value)} required className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
          <input type="text" placeholder="Street Address" value={line1} onChange={(e) => setLine1(e.target.value)} required className="sm:col-span-2 px-3 py-2 border border-[#E8E4DC] rounded-md" />
          <input type="text" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} required className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
          <input type="text" placeholder="State" value={stateName} onChange={(e) => setStateName(e.target.value)} required className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-md bg-[#171717] text-white font-semibold">
          Save Address
        </button>
      </form>
    </AccountShell>
  );
}

export function AccountInvoicesPage() {
  const { auth, db } = useStore();
  const myOrderIds = new Set(db.orders.filter((o) => o.customerId === auth?.userId).map((o) => o.id));
  const myInvoices = db.invoices.filter((inv) => myOrderIds.has(inv.orderId));
  const [selectedInvId, setSelectedInvId] = useState(myInvoices[0]?.id || '');
  const activeInvoice = myInvoices.find((i) => i.id === selectedInvId) || myInvoices[0];

  return (
    <AccountShell title="Invoices">
      {myInvoices.length === 0 ? (
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-10 text-center text-xs text-[#737373]">
          No demonstration invoices generated yet.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 no-print">
            {myInvoices.map((inv) => (
              <button
                key={inv.id}
                type="button"
                onClick={() => setSelectedInvId(inv.id)}
                className={`px-3.5 py-2 rounded-md border text-xs font-mono-num ${
                  activeInvoice?.id === inv.id
                    ? 'bg-[#171717] text-white border-[#171717]'
                    : 'bg-white border-[#E8E4DC] text-[#171717]'
                }`}
              >
                {inv.invoiceNumber} ({formatINR(inv.totalAmount)})
              </button>
            ))}
          </div>
          {activeInvoice && <InvoicePreview invoice={activeInvoice} />}
        </div>
      )}
    </AccountShell>
  );
}

export function AccountReturnsPage() {
  const { auth, db } = useStore();
  const myReturns = db.returns.filter((r) => r.customerId === auth?.userId);

  return (
    <AccountShell title="Returns & Cancellations">
      <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
        {myReturns.length === 0 ? (
          <p className="p-8 text-xs text-[#737373] text-center">
            No return or cancellation requests submitted. Open an order under My Orders to request one.
          </p>
        ) : (
          <div className="divide-y divide-[#E8E4DC] text-xs">
            {myReturns.map((r) => (
              <div key={r.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-semibold text-[#171717]">
                    {r.type} · <span className="font-mono-num">{r.orderNumber}</span>
                  </p>
                  <p className="text-[#737373]">Reason: {r.reason}</p>
                  {r.adminNotes && <p className="text-[#171717]">Admin Note: {r.adminNotes}</p>}
                </div>
                <div className="text-right space-y-1">
                  <p className="font-semibold text-[#171717]">{r.status}</p>
                  <p className="text-[#737373]">Refund: {r.refundStatus}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AccountShell>
  );
}

export function AccountNotificationsPage() {
  const { auth, db, markNotificationRead, markAllNotificationsRead } = useStore();
  const notifs = db.notifications.filter(
    (n) => n.targetRole === 'customer' && (!n.targetUserId || n.targetUserId === auth?.userId)
  );

  return (
    <AccountShell title="Notifications">
      <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
        <div className="px-5 py-3 bg-[#FAF8F3] border-b border-[#E8E4DC] flex items-center justify-between text-xs">
          <span className="font-semibold">{notifs.length} Notifications</span>
          <button
            type="button"
            onClick={() => markAllNotificationsRead('customer', auth?.userId)}
            className="inline-flex items-center gap-1 text-[#E50012] font-semibold hover:underline"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark all as read
          </button>
        </div>
        <div className="divide-y divide-[#E8E4DC] text-xs">
          {notifs.length === 0 ? (
            <p className="p-8 text-center text-[#737373]">No notifications yet.</p>
          ) : (
            notifs.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`p-4 flex items-start justify-between gap-4 cursor-pointer ${
                  !n.isRead ? 'bg-[#FAF8F3]' : 'bg-white'
                }`}
              >
                <div>
                  <p className="font-semibold text-[#171717]">
                    {n.title} {!n.isRead && <span className="text-[#E50012]">(Unread)</span>}
                  </p>
                  <p className="text-[#737373] mt-0.5">{n.message}</p>
                </div>
                <span className="text-[11px] font-mono-num text-[#737373] shrink-0">
                  {formatDateTime(n.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </AccountShell>
  );
}

export function AccountProfilePage() {
  const { auth, db, updateCustomerProfile, showToast } = useStore();
  const customer = db.customers.find((c) => c.id === auth?.userId);
  const [fullName, setFullName] = useState(customer?.fullName || auth?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');

  return (
    <AccountShell title="My Profile & Password">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (customer) updateCustomerProfile(customer.id, { fullName, phone });
          }}
          className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-4 text-xs"
        >
          <h2 className="font-display text-lg font-semibold">Profile Details</h2>
          <div>
            <label className="block font-medium mb-1">Full Name</label>
            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Email</label>
            <input type="email" value={auth?.email || ''} readOnly className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md bg-[#FAF8F3] text-[#737373]" />
          </div>
          <div>
            <label className="block font-medium mb-1">Phone Number</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-md bg-[#171717] text-white font-semibold">
            Save Profile
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!currPass || newPass.length < 6) {
              showToast('Enter current password and a new password (min 6 chars).', 'error');
              return;
            }
            setCurrPass('');
            setNewPass('');
            showToast('Password updated (Simulated Demo).');
          }}
          className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-4 text-xs"
        >
          <h2 className="font-display text-lg font-semibold">Change Password (Demo)</h2>
          <div>
            <label className="block font-medium mb-1">Current Password</label>
            <input type="password" value={currPass} onChange={(e) => setCurrPass(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">New Password</label>
            <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-md bg-[#E50012] text-white font-semibold">
            Update Password
          </button>
        </form>
      </div>
    </AccountShell>
  );
}
