import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X, Trash2, Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

export function CartDrawer() {
  const {
    db,
    cart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateCartQty,
    removeFromCart,
    moveToWishlist,
  } = useStore();
  const navigate = useNavigate();

  const detailedItems = cart
    .map((ci) => {
      const product = db.products.find((p) => p.id === ci.productId);
      const variant = product?.variants.find((v) => v.id === ci.variantId);
      if (!product || !variant) return null;
      return { ...ci, product, variant, lineTotal: variant.price * ci.quantity };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/45"
            onClick={() => setIsCartDrawerOpen(false)}
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.22 }}
            className="relative z-10 w-full max-w-md bg-white h-full flex flex-col border-l border-[#E8E4DC] shadow-2xl"
            aria-label="Shopping cart drawer"
          >
            <div className="px-6 py-4 border-b border-[#E8E4DC] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#E50012]" />
                <h2 className="font-display text-lg font-semibold text-[#171717]">
                  Shopping Cart ({detailedItems.reduce((s, i) => s + i.quantity, 0)})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartDrawerOpen(false)}
                className="p-1.5 rounded-md hover:bg-[#FAF8F3] text-[#737373] hover:text-[#171717]"
                aria-label="Close cart drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {detailedItems.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <ShoppingBag className="w-10 h-10 text-[#C9A34E] mx-auto" />
                  <div>
                    <p className="font-display text-lg text-[#171717]">Your cart is empty</p>
                    <p className="text-sm text-[#737373] mt-1">
                      Explore Maahavira Gold canisters, thali sets, and diningware.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigate('/shop');
                    }}
                    className="px-5 py-2.5 rounded-md bg-[#E50012] text-white text-sm font-semibold hover:bg-[#C80010]"
                  >
                    Browse Catalogue
                  </button>
                </div>
              ) : (
                detailedItems.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantId}`}
                    className="flex gap-4 pb-4 border-b border-[#E8E4DC]"
                  >
                    <Link
                      to={`/product/${item.product.slug}`}
                      onClick={() => setIsCartDrawerOpen(false)}
                      className="w-20 h-20 bg-[#FAF8F3] border border-[#E8E4DC] rounded-md p-2 flex items-center justify-center shrink-0"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full h-full object-contain"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${item.product.slug}`}
                          onClick={() => setIsCartDrawerOpen(false)}
                          className="text-sm font-semibold text-[#171717] hover:text-[#E50012] line-clamp-1"
                        >
                          {item.product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.variantId)}
                          className="text-[#737373] hover:text-[#DC2626] p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#737373] mt-0.5">
                        <span className="font-mono-num text-[#A38139]">{item.product.code}</span> · {item.variant.label}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[#E8E4DC] rounded-md">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                            className="px-2.5 py-1 text-xs hover:bg-[#FAF8F3]"
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <span className="px-2.5 py-1 text-xs tabular-nums font-medium">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.productId, item.variantId, item.quantity + 1)}
                            className="px-2.5 py-1 text-xs hover:bg-[#FAF8F3]"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#171717] tabular-nums">
                          {formatINR(item.lineTotal)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => moveToWishlist(item.productId, item.variantId)}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#737373] hover:text-[#171717]"
                      >
                        <Heart className="w-3 h-3" /> Move to wishlist
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {detailedItems.length > 0 && (
              <div className="p-6 bg-[#FAF8F3] border-t border-[#E8E4DC] space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#737373]">Demo Subtotal</span>
                  <span className="font-semibold text-base text-[#171717] tabular-nums">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <p className="text-xs text-[#737373]">
                  Shipping and applicable coupons are calculated at checkout. All prices are demonstration figures.
                </p>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigate('/cart');
                    }}
                    className="px-4 py-2.5 rounded-md border border-[#171717] text-[#171717] text-sm font-semibold hover:bg-white transition-colors"
                  >
                    View Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartDrawerOpen(false);
                      navigate('/checkout');
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-md bg-[#E50012] hover:bg-[#C80010] text-white text-sm font-semibold transition-colors"
                  >
                    Checkout <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
