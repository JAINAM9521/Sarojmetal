import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Heart, ArrowRight, ShoppingBag, Tag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StorefrontLayout } from '../../components/StorefrontLayout';
import { formatINR } from '../../utils/format';

export function CartPage() {
  const { db, cart, updateCartQty, removeFromCart, moveToWishlist, validateCoupon } = useStore();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; message: string } | null>(null);
  const [couponError, setCouponError] = useState('');

  const detailedItems = cart
    .map((ci) => {
      const product = db.products.find((p) => p.id === ci.productId);
      const variant = product?.variants.find((v) => v.id === ci.variantId);
      if (!product || !variant) return null;
      return { ...ci, product, variant, lineTotal: variant.price * ci.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const discount = appliedCoupon ? Math.min(appliedCoupon.discount, subtotal) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shippingEstimate =
    detailedItems.length === 0
      ? 0
      : afterDiscount >= db.business.freeShippingThreshold
      ? 0
      : db.business.standardShippingCharge;
  const taxSummary = db.business.gstEnabled
    ? Math.round((afterDiscount * db.business.gstRatePercent) / 100)
    : 0;
  const total = afterDiscount + shippingEstimate + taxSummary;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const res = validateCoupon(couponCode, subtotal);
    if (!res.valid) {
      setAppliedCoupon(null);
      setCouponError(res.message);
      return;
    }
    setAppliedCoupon({
      code: res.coupon!.code,
      discount: res.discount,
      message: res.message,
    });
  };

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <nav className="text-xs text-[#737373] mb-4 flex items-center gap-2">
          <Link to="/" className="hover:text-[#171717]">Home</Link>
          <span>/</span>
          <span className="text-[#171717] font-medium">Shopping Cart</span>
        </nav>

        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717] mb-8">
          Shopping Cart
        </h1>

        {detailedItems.length === 0 ? (
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-14 text-center space-y-4">
            <ShoppingBag className="w-12 h-12 text-[#C9A34E] mx-auto" />
            <h2 className="font-display text-2xl text-[#171717]">Your shopping cart is empty</h2>
            <p className="text-sm text-[#737373] max-w-md mx-auto">
              Browse the Maahavira Gold by Saroj Metal catalogue to add canisters, thali sets, or diningware.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#E50012] text-white text-sm font-semibold hover:bg-[#C80010]"
            >
              Continue Shopping <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 bg-white border border-[#E8E4DC] rounded-lg divide-y divide-[#E8E4DC]">
              {detailedItems.map((item) => (
                <div key={`${item.productId}-${item.variantId}`} className="p-5 flex flex-col sm:flex-row gap-5">
                  <Link
                    to={`/product/${item.product.slug}`}
                    className="w-28 h-24 bg-[#FAF8F3] border border-[#E8E4DC] rounded-md p-2 flex items-center justify-center shrink-0"
                  >
                    <img src={item.product.image} alt={item.product.name} className="w-full h-full object-contain" />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono-num text-[#A38139]">{item.product.code}</span>
                        <Link
                          to={`/product/${item.product.slug}`}
                          className="block font-display text-lg font-semibold text-[#171717] hover:text-[#E50012]"
                        >
                          {item.product.name}
                        </Link>
                        <p className="text-xs text-[#737373] mt-0.5">
                          Variant: {item.variant.label} · Unit Price: {formatINR(item.variant.price)}
                        </p>
                      </div>
                      <span className="text-base font-semibold text-[#171717] tabular-nums">
                        {formatINR(item.lineTotal)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                      <div className="inline-flex items-center border border-[#E8E4DC] rounded-md">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                          className="px-3 py-1.5 text-xs hover:bg-[#FAF8F3]"
                        >
                          -
                        </button>
                        <span className="px-3 py-1.5 text-xs font-semibold tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.variantId, item.quantity + 1)}
                          className="px-3 py-1.5 text-xs hover:bg-[#FAF8F3]"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <button
                          type="button"
                          onClick={() => moveToWishlist(item.productId, item.variantId)}
                          className="inline-flex items-center gap-1 text-[#737373] hover:text-[#171717]"
                        >
                          <Heart className="w-3.5 h-3.5" /> Move to Wishlist
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.variantId)}
                          className="inline-flex items-center gap-1 text-[#DC2626] hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary & Coupon */}
            <aside className="lg:col-span-4 bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-5">
              <h2 className="font-display text-xl font-semibold text-[#171717]">Order Summary</h2>

              <form onSubmit={handleApplyCoupon} className="space-y-2">
                <label className="block text-xs font-medium text-[#737373]">
                  Have a demo coupon? (Try <span className="font-mono-num text-[#171717]">DEMO10</span>)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="Enter coupon code"
                    className="flex-1 px-3 py-2 text-xs border border-[#E8E4DC] rounded-md focus:outline-none focus:border-[#C9A34E]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-md bg-[#171717] text-white text-xs font-semibold hover:bg-[#2c2c2c]"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-xs text-[#DC2626]">{couponError}</p>}
                {appliedCoupon && (
                  <p className="text-xs text-[#15803D] inline-flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> {appliedCoupon.message}
                  </p>
                )}
              </form>

              <div className="space-y-2.5 text-xs pt-4 border-t border-[#E8E4DC]">
                <div className="flex justify-between text-[#737373]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#171717]">{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Coupon Discount ({appliedCoupon?.code})</span>
                    <span className="tabular-nums">-{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#737373]">
                  <span>Estimated Standard Shipping</span>
                  <span className="tabular-nums text-[#171717]">
                    {shippingEstimate === 0 ? 'Complimentary' : formatINR(shippingEstimate)}
                  </span>
                </div>
                <div className="flex justify-between text-[#737373]">
                  <span>Tax Summary ({db.business.gstEnabled ? `${db.business.gstRatePercent}%` : 'Demo Pre-Tax'})</span>
                  <span className="tabular-nums text-[#171717]">{formatINR(taxSummary)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-[#171717] pt-3 border-t border-[#E8E4DC]">
                  <span>Total (Demo INR)</span>
                  <span className="tabular-nums">{formatINR(total)}</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/checkout', { state: { couponCode: appliedCoupon?.code || '' } })}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#E50012] hover:bg-[#C80010] text-white text-sm font-semibold transition-colors"
                >
                  Proceed to Checkout <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/shop"
                  className="block text-center py-2.5 rounded-md border border-[#E8E4DC] text-xs font-semibold text-[#171717] hover:bg-[#FAF8F3]"
                >
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}
