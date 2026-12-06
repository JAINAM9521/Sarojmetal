import React, { useState } from 'react';
import { Download, CheckCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from './adminNav';
import { exportCsv, formatDateTime, formatINR } from '../../utils/format';

export function AdminReturnsPage() {
  const { db, adminReviewReturn } = useStore();
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [restockMap, setRestockMap] = useState<Record<string, boolean>>({});
  const [refundMap, setRefundMap] = useState<Record<string, boolean>>({});

  return (
    <DashboardLayout role="admin" title="Returns & Refunds" breadcrumb="Admin / Returns" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-4 text-xs">
        {db.returns.length === 0 ? (
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-10 text-center text-[#737373]">
            No return or cancellation requests recorded.
          </div>
        ) : (
          db.returns.map((r) => (
            <div key={r.id} className="bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-sm text-[#171717]">
                    {r.type} · <span className="font-mono-num">{r.orderNumber}</span> ({r.customerName})
                  </p>
                  <p className="text-[#737373] mt-0.5">Customer Reason: {r.reason}</p>
                  {r.employeeNotes && (
                    <p className="text-[#171717] mt-1">
                      Employee Inspection: {r.itemsReceived ? 'Items Received' : 'Pending Receipt'} — {r.employeeNotes}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-semibold">{r.status}</p>
                  <p className="text-[#737373]">Refund: {r.refundStatus} · Restocked: {r.restocked ? 'Yes' : 'No'}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E8E4DC] flex flex-wrap items-center gap-4">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    disabled={r.restocked}
                    checked={r.restocked || (restockMap[r.id] ?? true)}
                    onChange={(e) => setRestockMap((m) => ({ ...m, [r.id]: e.target.checked }))}
                  />
                  <span>Restock inventory {r.restocked && '(Already restocked)'}</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    disabled={r.refundStatus === 'Refunded'}
                    checked={r.refundStatus === 'Refunded' || (refundMap[r.id] ?? true)}
                    onChange={(e) => setRefundMap((m) => ({ ...m, [r.id]: e.target.checked }))}
                  />
                  <span>Issue simulated refund {r.refundStatus === 'Refunded' && '(Already refunded)'}</span>
                </label>
                <input
                  type="text"
                  placeholder="Admin review notes..."
                  value={notesMap[r.id] ?? r.adminNotes ?? ''}
                  onChange={(e) => setNotesMap((m) => ({ ...m, [r.id]: e.target.value }))}
                  className="flex-1 min-w-48 px-3 py-1.5 border border-[#E8E4DC] rounded"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      adminReviewReturn(r.id, 'Approved', {
                        restock: restockMap[r.id] ?? true,
                        refund: refundMap[r.id] ?? true,
                        adminNotes: notesMap[r.id] || 'Approved by Admin.',
                      })
                    }
                    className="px-3 py-1.5 rounded bg-[#15803D] text-white font-semibold"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      adminReviewReturn(r.id, 'Rejected', {
                        restock: false,
                        refund: false,
                        adminNotes: notesMap[r.id] || 'Rejected by Admin.',
                      })
                    }
                    className="px-3 py-1.5 rounded bg-[#DC2626] text-white font-semibold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}

export function AdminCouponsPage() {
  const { db, addCoupon, toggleCoupon, deleteCoupon } = useStore();
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState(10);
  const [minOrder, setMinOrder] = useState(1500);
  const [maxDiscount, setMaxDiscount] = useState(500);
  const [expiry, setExpiry] = useState('2027-12-31');
  const [limit, setLimit] = useState(50);
  const [err, setErr] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addCoupon({
      code,
      type,
      value,
      minOrderValue: minOrder,
      maxDiscount: type === 'percentage' ? maxDiscount : undefined,
      expiryDate: expiry,
      usageLimit: limit,
      isActive: true,
    });
    if (!res.ok) setErr(res.error || 'Error');
    else {
      setErr('');
      setCode('');
    }
  };

  return (
    <DashboardLayout role="admin" title="Discounts & Coupons" breadcrumb="Admin / Coupons" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        <form onSubmit={handleAdd} className="bg-white border border-[#E8E4DC] rounded-lg p-5 space-y-3">
          <h2 className="font-semibold text-sm">Create Demo Coupon</h2>
          {err && <p className="text-[#DC2626]">{err}</p>}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            <input type="text" placeholder="Code (e.g. GOLD15)" value={code} onChange={(e) => setCode(e.target.value)} required className="px-3 py-2 border border-[#E8E4DC] rounded-md uppercase" />
            <select value={type} onChange={(e) => setType(e.target.value as 'percentage' | 'fixed')} className="px-3 py-2 border border-[#E8E4DC] rounded-md">
              <option value="percentage">Percentage %</option>
              <option value="fixed">Fixed ₹</option>
            </select>
            <input type="number" placeholder="Value" value={value} onChange={(e) => setValue(Number(e.target.value))} className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
            <input type="number" placeholder="Min Order ₹" value={minOrder} onChange={(e) => setMinOrder(Number(e.target.value))} className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
            <input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
            <button type="submit" className="px-4 py-2 rounded-md bg-[#E50012] text-white font-semibold">Create</button>
          </div>
        </form>

        <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Discount</th>
                <th className="py-3 px-4">Min Order</th>
                <th className="py-3 px-4">Usage</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4DC]">
              {db.coupons.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 px-4 font-mono-num font-semibold">{c.code}</td>
                  <td className="py-3 px-4">{c.type === 'percentage' ? `${c.value}%` : formatINR(c.value)}</td>
                  <td className="py-3 px-4 tabular-nums">{formatINR(c.minOrderValue)}</td>
                  <td className="py-3 px-4 tabular-nums">{c.usedCount} / {c.usageLimit}</td>
                  <td className="py-3 px-4">
                    <button type="button" onClick={() => toggleCoupon(c.id)} className={`px-2 py-0.5 rounded border ${c.isActive ? 'border-[#15803D] text-[#15803D]' : 'border-[#DC2626] text-[#DC2626]'}`}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button type="button" onClick={() => deleteCoupon(c.id)} className="text-[#DC2626] hover:underline">Delete</button>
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

export function AdminReportsPage() {
  const { db } = useStore();

  const exportOrdersReport = () => {
    exportCsv(
      'maahavira-orders-report.csv',
      ['Order Number', 'Customer', 'Date', 'Items', 'Subtotal', 'Discount', 'Shipping', 'Total', 'Payment Status', 'Order Status'],
      db.orders.map((o) => [
        o.orderNumber,
        o.customerName,
        o.createdAt,
        o.items.length,
        o.subtotal,
        o.discountAmount,
        o.shippingCharge,
        o.totalAmount,
        o.paymentStatus,
        o.orderStatus,
      ])
    );
  };

  const exportInventoryReport = () => {
    const rows: (string | number)[][] = [];
    for (const p of db.products) {
      for (const v of p.variants) {
        rows.push([p.code, p.name, p.categoryName, v.label, v.price, v.stock, v.lowStockThreshold]);
      }
    }
    exportCsv(
      'maahavira-inventory-report.csv',
      ['SKU', 'Product', 'Category', 'Variant', 'Demo Price (INR)', 'Stock', 'Low Stock Threshold'],
      rows
    );
  };

  return (
    <DashboardLayout role="admin" title="Reports & CSV Exports" breadcrumb="Admin / Reports" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-3">
            <h2 className="text-base font-semibold">Sales & Order Report</h2>
            <p className="text-[#737373]">
              Export all demonstration orders, totals, payment statuses, and fulfilment statuses as CSV.
            </p>
            <button type="button" onClick={exportOrdersReport} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#171717] text-white font-semibold">
              <Download className="w-4 h-4" /> Export Orders CSV
            </button>
          </div>

          <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-3">
            <h2 className="text-base font-semibold">Inventory & Low-Stock Report</h2>
            <p className="text-[#737373]">
              Export all 43 catalogue SKUs with variant pricing, available stock, and threshold levels.
            </p>
            <button type="button" onClick={exportInventoryReport} className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#E50012] text-white font-semibold">
              <Download className="w-4 h-4" /> Export Inventory CSV
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function AdminWebsiteSettingsPage() {
  const { db, updateWebsiteSettings } = useStore();
  const [announcementsText, setAnnouncementsText] = useState(db.website.announcements.join('\n'));
  const [storyTitle, setStoryTitle] = useState(db.website.brandStoryTitle);
  const [storyBody, setStoryBody] = useState(db.website.brandStoryBody);
  const [whatsapp, setWhatsapp] = useState(db.website.whatsappNumber);
  const [emailPl, setEmailPl] = useState(db.website.contactEmailPlaceholder);
  const [phonePl, setPhonePl] = useState(db.website.contactPhonePlaceholder);
  const [addrPl, setAddrPl] = useState(db.website.officeAddressPlaceholder);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateWebsiteSettings({
      announcements: announcementsText.split('\n').map((s) => s.trim()).filter(Boolean),
      brandStoryTitle: storyTitle,
      brandStoryBody: storyBody,
      whatsappNumber: whatsapp,
      contactEmailPlaceholder: emailPl,
      contactPhonePlaceholder: phonePl,
      officeAddressPlaceholder: addrPl,
    });
  };

  return (
    <DashboardLayout role="admin" title="Website Management" breadcrumb="Admin / Website" links={ADMIN_SIDEBAR_LINKS}>
      <form onSubmit={handleSave} className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-5 text-xs">
        <div>
          <label className="block font-medium mb-1">Announcement Bar Messages (one per line)</label>
          <textarea rows={3} value={announcementsText} onChange={(e) => setAnnouncementsText(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
        </div>
        <div>
          <label className="block font-medium mb-1">Brand Story Heading</label>
          <input type="text" value={storyTitle} onChange={(e) => setStoryTitle(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
        </div>
        <div>
          <label className="block font-medium mb-1">Brand Story Introduction</label>
          <textarea rows={3} value={storyBody} onChange={(e) => setStoryBody(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">WhatsApp Business Number (with country code, e.g. 9198XXXXXXXX)</label>
            <input type="text" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="Leave empty for demo mode prompt" className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Contact Email (Configurable)</label>
            <input type="text" value={emailPl} onChange={(e) => setEmailPl(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Contact Phone (Configurable)</label>
            <input type="text" value={phonePl} onChange={(e) => setPhonePl(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Office Address (Configurable)</label>
            <input type="text" value={addrPl} onChange={(e) => setAddrPl(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
        </div>
        <button type="submit" className="px-6 py-2.5 rounded-md bg-[#E50012] text-white font-semibold">
          Publish Storefront Changes
        </button>
      </form>
    </DashboardLayout>
  );
}

export function AdminNotificationsPage() {
  const { db, markNotificationRead, markAllNotificationsRead } = useStore();
  const notifs = db.notifications.filter((n) => n.targetRole === 'admin');

  return (
    <DashboardLayout role="admin" title="Notifications" breadcrumb="Admin / Notifications" links={ADMIN_SIDEBAR_LINKS}>
      <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden text-xs">
        <div className="px-5 py-3 bg-[#FAF8F3] border-b border-[#E8E4DC] flex items-center justify-between">
          <span className="font-semibold">{notifs.length} Admin Alerts</span>
          <button type="button" onClick={() => markAllNotificationsRead('admin')} className="inline-flex items-center gap-1 text-[#E50012] font-semibold">
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
        </div>
        <div className="divide-y divide-[#E8E4DC]">
          {notifs.map((n) => (
            <div key={n.id} onClick={() => markNotificationRead(n.id)} className={`p-4 cursor-pointer ${!n.isRead ? 'bg-[#FAF8F3]' : ''}`}>
              <div className="flex justify-between">
                <span className="font-semibold">{n.title} {!n.isRead && <span className="text-[#E50012]">(Unread)</span>}</span>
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

export function AdminSettingsPage() {
  const { db, updateBusinessSettings } = useStore();
  const [gstEnabled, setGstEnabled] = useState(db.business.gstEnabled);
  const [gstRate, setGstRate] = useState(db.business.gstRatePercent);
  const [gstNum, setGstNum] = useState(db.business.gstNumberPlaceholder);
  const [codEnabled, setCodEnabled] = useState(db.business.codEnabled);
  const [upiEnabled, setUpiEnabled] = useState(db.business.upiEnabled);
  const [cardEnabled, setCardEnabled] = useState(db.business.cardEnabled);
  const [netEnabled, setNetEnabled] = useState(db.business.netBankingEnabled);

  return (
    <DashboardLayout role="admin" title="Business Settings" breadcrumb="Admin / Settings" links={ADMIN_SIDEBAR_LINKS}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateBusinessSettings({
            gstEnabled,
            gstRatePercent: gstRate,
            gstNumberPlaceholder: gstNum,
            codEnabled,
            upiEnabled,
            cardEnabled,
            netBankingEnabled: netEnabled,
          });
        }}
        className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-5 text-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Company / Brand</label>
            <input type="text" readOnly value={`${db.business.brandName} by ${db.business.companyName}`} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md bg-[#FAF8F3]" />
          </div>
          <div>
            <label className="block font-medium mb-1">GSTIN Placeholder</label>
            <input type="text" value={gstNum} onChange={(e) => setGstNum(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">GST Rate (%)</label>
            <input type="number" value={gstRate} onChange={(e) => setGstRate(Number(e.target.value))} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-2">
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={gstEnabled} onChange={(e) => setGstEnabled(e.target.checked)} /> Enable Tax Calculation at Checkout</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={upiEnabled} onChange={(e) => setUpiEnabled(e.target.checked)} /> UPI (Simulated)</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={cardEnabled} onChange={(e) => setCardEnabled(e.target.checked)} /> Cards (Simulated)</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={netEnabled} onChange={(e) => setNetEnabled(e.target.checked)} /> Net Banking (Simulated)</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={codEnabled} onChange={(e) => setCodEnabled(e.target.checked)} /> Cash on Delivery</label>
        </div>

        <button type="submit" className="px-6 py-2.5 rounded-md bg-[#171717] text-white font-semibold">
          Save Business Settings
        </button>
      </form>
    </DashboardLayout>
  );
}
