import React from 'react';
import { Check, XCircle, Truck, ExternalLink } from 'lucide-react';
import { Order } from '../types';
import { formatDateTime, ORDER_STATUS_FLOW } from '../utils/format';

export function OrderTimeline({ order }: { order: Order }) {
  const isCancelled = order.orderStatus === 'Cancelled';
  const currentIdx = ORDER_STATUS_FLOW.indexOf(order.orderStatus);

  return (
    <div className="space-y-6">
      {isCancelled ? (
        <div className="p-4 rounded-lg bg-[#DC2626]/5 border border-[#DC2626]/20 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#DC2626]">Order Cancelled</p>
            <p className="text-xs text-[#737373] mt-0.5">
              Last updated {formatDateTime(order.updatedAt)}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {ORDER_STATUS_FLOW.map((step, idx) => {
            const done = idx <= currentIdx;
            const current = idx === currentIdx;
            const event = order.timeline.find((t) => t.status === step);
            return (
              <div
                key={step}
                className={`p-3 rounded-lg border transition-colors ${
                  current
                    ? 'border-[#C9A34E] bg-[#FAF8F3]'
                    : done
                    ? 'border-[#15803D]/30 bg-white'
                    : 'border-[#E8E4DC] bg-white opacity-60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-mono-num text-[#737373]">0{idx + 1}</span>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                      done ? 'bg-[#15803D] text-white' : 'bg-[#E8E4DC] text-[#737373]'
                    }`}
                  >
                    {done ? <Check className="w-3 h-3" /> : idx + 1}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#171717]">{step}</p>
                {event && (
                  <p className="text-[10px] text-[#737373] mt-1">{formatDateTime(event.timestamp)}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {order.shippingInfo?.trackingNumber && (
        <div className="p-4 rounded-lg bg-[#FAF8F3] border border-[#E8E4DC] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Truck className="w-5 h-5 text-[#A38139] shrink-0" />
            <div className="text-xs space-y-0.5">
              <p className="font-semibold text-[#171717]">
                Courier: {order.shippingInfo.courierName}
              </p>
              <p className="text-[#737373]">
                Tracking #: <span className="font-mono-num text-[#171717]">{order.shippingInfo.trackingNumber}</span>
                {order.shippingInfo.dispatchDate && ` · Dispatched ${order.shippingInfo.dispatchDate}`}
                {order.shippingInfo.estimatedDeliveryDate && ` · Est. Delivery ${order.shippingInfo.estimatedDeliveryDate}`}
              </p>
            </div>
          </div>
          {order.shippingInfo.trackingUrl && (
            <a
              href={order.shippingInfo.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E50012] hover:underline"
            >
              Track Shipment <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}

      <div className="border border-[#E8E4DC] rounded-lg bg-white divide-y divide-[#E8E4DC]">
        <div className="px-4 py-2.5 bg-[#FAF8F3] text-xs font-semibold text-[#171717]">
          Activity Timeline
        </div>
        {order.timeline
          .slice()
          .reverse()
          .map((ev, i) => (
            <div key={`${ev.status}-${i}`} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-semibold text-[#171717]">{ev.status}</span>
                <span className="text-[#737373]"> — {ev.note}</span>
              </div>
              <span className="text-[#737373] font-mono-num">
                {formatDateTime(ev.timestamp)} · {ev.actor}
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}
