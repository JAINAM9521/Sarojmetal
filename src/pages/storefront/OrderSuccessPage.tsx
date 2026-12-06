import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StorefrontLayout } from '../../components/StorefrontLayout';
import { InvoicePreview } from '../../components/InvoicePreview';

export function OrderSuccessPage() {
  const { id } = useParams();
  const { db } = useStore();

  const order = db.orders.find((o) => o.id === id);
  const invoice = db.invoices.find((inv) => inv.orderId === id);

  if (!order) {
    return (
      <StorefrontLayout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display text-3xl font-semibold">Order Not Found</h1>
          <Link to="/shop" className="inline-flex px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold">
            Continue Shopping
          </Link>
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="bg-white border border-[#E8E4DC] rounded-lg p-8 text-center space-y-4 no-print">
          <CheckCircle2 className="w-12 h-12 text-[#15803D] mx-auto" />
          <p className="text-xs uppercase tracking-wider text-[#A38139] font-semibold">
            Demonstration Order Confirmed
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#171717]">
            Thank You, {order.customerName}
          </h1>
          <p className="text-sm text-[#737373]">
            Order <span className="font-mono-num font-semibold text-[#171717]">{order.orderNumber}</span> has been created and synchronized across the Admin and Employee dashboards.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to={`/account/orders/${order.id}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold hover:bg-[#C80010]"
            >
              Track Order <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/shop"
              className="px-5 py-2.5 rounded-md border border-[#171717] text-xs font-semibold text-[#171717] hover:bg-[#FAF8F3]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>

        {invoice && <InvoicePreview invoice={invoice} />}
      </div>
    </StorefrontLayout>
  );
}
