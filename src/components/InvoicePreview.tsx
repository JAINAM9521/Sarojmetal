import React from 'react';
import { Printer } from 'lucide-react';
import { InvoiceRecord } from '../types';
import { useStore } from '../context/StoreContext';
import { formatDate, formatINR } from '../utils/format';
import { BrandLogo } from './BrandLogo';

export function InvoicePreview({ invoice }: { invoice: InvoiceRecord }) {
  const { db } = useStore();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <p className="text-xs text-[#737373]">
          Demonstration Invoice Preview — Official tax and GSTIN fields remain placeholders until configured.
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#171717] text-white text-xs font-semibold hover:bg-[#2c2c2c] transition-colors"
        >
          <Printer className="w-4 h-4" /> Print / Save as PDF
        </button>
      </div>

      <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 sm:p-8 print-only-area space-y-6">
        <div className="px-3 py-2 rounded bg-[#FAF8F3] border border-[#E8E4DC] text-xs font-medium text-[#A38139] text-center">
          DEMONSTRATION INVOICE — NOT FOR OFFICIAL TAX OR ACCOUNTING USE UNTIL CONFIGURED BY SAROJ METAL
        </div>

        <div className="flex flex-wrap items-start justify-between gap-6 pb-6 border-b border-[#E8E4DC]">
          <div className="space-y-2">
            <BrandLogo size="md" showParent />
            <div className="text-xs text-[#737373] pt-1 space-y-0.5">
              <p className="font-semibold text-[#171717]">{db.business.companyName} ({db.business.brandName})</p>
              <p>{db.business.location}</p>
              <p>GSTIN: {db.business.gstNumberPlaceholder}</p>
            </div>
          </div>

          <div className="text-left sm:text-right text-xs space-y-1">
            <h2 className="font-display text-2xl font-semibold text-[#171717]">Invoice</h2>
            <p className="text-[#737373]">
              Invoice No: <span className="font-mono-num text-[#171717] font-semibold">{invoice.invoiceNumber}</span>
            </p>
            <p className="text-[#737373]">
              Order No: <span className="font-mono-num text-[#171717] font-semibold">{invoice.orderNumber}</span>
            </p>
            <p className="text-[#737373]">Date: {formatDate(invoice.issuedAt)}</p>
            <p className="text-[#737373]">
              Payment: {invoice.paymentMethod} ({invoice.paymentStatus})
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
          <div>
            <p className="font-semibold text-[#171717] uppercase tracking-wider mb-1">Billed To</p>
            <p className="font-semibold text-[#171717]">{invoice.customerName}</p>
            <p className="text-[#737373]">{invoice.billingAddress.line1}</p>
            {invoice.billingAddress.line2 && <p className="text-[#737373]">{invoice.billingAddress.line2}</p>}
            <p className="text-[#737373]">
              {invoice.billingAddress.city}, {invoice.billingAddress.state} — {invoice.billingAddress.pincode}
            </p>
            <p className="text-[#737373]">
              {invoice.customerEmail} · {invoice.customerPhone}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-y border-[#E8E4DC] bg-[#FAF8F3] text-[#737373] text-left">
                <th className="py-2.5 px-3 font-semibold">Code</th>
                <th className="py-2.5 px-3 font-semibold">Product & Variant</th>
                <th className="py-2.5 px-3 font-semibold text-right">Qty</th>
                <th className="py-2.5 px-3 font-semibold text-right">Unit Price</th>
                <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4DC]">
              {invoice.items.map((item) => (
                <tr key={`${item.productId}-${item.variantId}`}>
                  <td className="py-3 px-3 font-mono-num text-[#A38139]">{item.productCode}</td>
                  <td className="py-3 px-3">
                    <p className="font-semibold text-[#171717]">{item.productName}</p>
                    <p className="text-[#737373]">{item.variantLabel}</p>
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums">{item.quantity}</td>
                  <td className="py-3 px-3 text-right tabular-nums">{formatINR(item.unitPrice)}</td>
                  <td className="py-3 px-3 text-right font-semibold tabular-nums">{formatINR(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <div className="w-full sm:w-72 space-y-2 text-xs pt-2 border-t border-[#E8E4DC]">
            <div className="flex justify-between text-[#737373]">
              <span>Subtotal</span>
              <span className="tabular-nums text-[#171717]">{formatINR(invoice.subtotal)}</span>
            </div>
            {invoice.discountAmount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <span>Coupon Discount</span>
                <span className="tabular-nums">-{formatINR(invoice.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#737373]">
              <span>Shipping Charges</span>
              <span className="tabular-nums text-[#171717]">
                {invoice.shippingCharge === 0 ? 'Complimentary' : formatINR(invoice.shippingCharge)}
              </span>
            </div>
            <div className="flex justify-between text-[#737373]">
              <span>Configured Tax ({db.business.gstEnabled ? `${db.business.gstRatePercent}%` : 'Not Configured'})</span>
              <span className="tabular-nums text-[#171717]">{formatINR(invoice.taxAmount)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-[#171717] pt-2 border-t border-[#E8E4DC]">
              <span>Grand Total (Demo INR)</span>
              <span className="tabular-nums">{formatINR(invoice.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
