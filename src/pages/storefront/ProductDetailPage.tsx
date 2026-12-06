import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Heart, ShoppingBag, Maximize2, MessageCircle, AlertTriangle, X, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StorefrontLayout } from '../../components/StorefrontLayout';
import { ProductCard } from '../../components/ProductCard';
import { formatINR } from '../../utils/format';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { db, addToCart, toggleWishlist, wishlist, recentlyViewed, recordProductView } = useStore();
  const navigate = useNavigate();

  const product = db.products.find((p) => p.slug === slug && p.isActive);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [zoomed, setZoomed] = useState(false);
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setQty(1);
    if (product) {
      recordProductView(product.id);
    }
  }, [product?.id, recordProductView]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return db.products
      .filter((p) => p.isActive && p.id !== product.id && p.categorySlug === product.categorySlug)
      .slice(0, 4);
  }, [db.products, product]);

  const recentProducts = useMemo(() => {
    if (!product) return [];
    return recentlyViewed
      .filter((id) => id !== product.id)
      .map((id) => db.products.find((p) => p.id === id && p.isActive))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .slice(0, 4);
  }, [db.products, product, recentlyViewed]);

  if (!product) {
    return (
      <StorefrontLayout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-display text-3xl font-semibold text-[#171717]">Product Not Found</h1>
          <p className="text-sm text-[#737373]">
            This item is unavailable or may have been deactivated in the Admin Panel.
          </p>
          <Link
            to="/shop"
            className="inline-flex px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold"
          >
            Back to Shop
          </Link>
        </div>
      </StorefrontLayout>
    );
  }

  const variant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const isWishlisted = wishlist.includes(product.id);
  const inStock = variant && variant.stock > 0;
  const discountPct =
    variant && variant.mrp > variant.price
      ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)
      : 0;

  // Dynamic specifications: only show fields present in catalogue data
  const specs: { label: string; value?: string }[] = [
    { label: 'Product Code (SKU)', value: product.code },
    { label: 'Category', value: product.categoryName },
    { label: 'Material', value: product.material },
    { label: 'Gauge', value: product.gauge },
    { label: 'Capacity', value: variant?.capacity || product.capacity },
    { label: 'Diameter', value: product.diameter },
    { label: 'Height', value: product.height },
    { label: 'Weight', value: product.weight },
    { label: 'Finish', value: product.finish },
    { label: 'Design', value: product.design },
    { label: 'Number of Pieces', value: product.pieces },
    { label: 'Set Contents', value: product.setContents },
    { label: 'Available Sizes', value: product.availableSizes },
  ].filter((s) => Boolean(s.value));

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-12">
        <nav className="text-xs text-[#737373] mb-6 flex items-center gap-2 flex-wrap">
          <Link to="/" className="hover:text-[#171717]">Home</Link>
          <span>/</span>
          <Link to={`/shop?category=${product.categorySlug}`} className="hover:text-[#171717]">
            {product.categoryName}
          </Link>
          <span>/</span>
          <span className="text-[#171717] font-medium">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Product Image Gallery + Zoom */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div
              className="relative bg-white border border-[#E8E4DC] rounded-lg p-8 aspect-[4/3] flex items-center justify-center overflow-hidden cursor-zoom-in"
              onClick={() => setZoomed((z) => !z)}
            >
              <img
                src={product.image}
                alt={`${product.code} ${product.name}`}
                className={`w-full h-full object-contain transition-transform duration-300 ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFullscreenOpen(true);
                }}
                className="absolute bottom-3 right-3 p-2 rounded-md bg-white/95 border border-[#E8E4DC] text-[#171717] hover:border-[#C9A34E]"
                aria-label="Open fullscreen product preview"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-[#737373] text-center">
              Original product photograph from Saroj Metal Leaflet · Click image to toggle zoom
            </p>
          </div>

          {/* Right: Contiguous Purchase Module & Dynamic Specs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 sm:p-8 space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#737373]">
                  <span className="font-mono-num uppercase tracking-wider text-[#A38139] font-semibold">
                    {product.code}
                  </span>
                  <span className={inStock ? 'text-[#15803D] font-semibold' : 'text-[#DC2626] font-semibold'}>
                    {inStock ? `In Stock (${variant.stock} available)` : 'Out of Stock'}
                  </span>
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717] mt-1.5">
                  {product.name}
                </h1>
                <p className="text-sm text-[#737373] mt-2 leading-relaxed">{product.description}</p>
              </div>

              {product.verificationNote && (
                <div className="p-3 rounded-md bg-[#FAF8F3] border border-[#C9A34E]/50 flex items-start gap-2.5 text-xs text-[#737373]">
                  <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#171717]">Catalogue Verification Note:</strong> {product.verificationNote}
                  </span>
                </div>
              )}

              {/* Pricing */}
              <div className="pt-4 border-t border-[#E8E4DC]">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-semibold text-[#171717] tabular-nums">
                    {formatINR(variant?.price ?? 0)}
                  </span>
                  {variant && variant.mrp > variant.price && (
                    <>
                      <span className="text-base text-[#737373] line-through tabular-nums">
                        {formatINR(variant.mrp)}
                      </span>
                      <span className="text-xs font-semibold text-[#15803D]">
                        {discountPct}% Demo Savings
                      </span>
                    </>
                  )}
                </div>
                <p className="text-[11px] text-[#737373] mt-1">
                  Sample retail demonstration price in INR (editable by Admin). Not an official Saroj Metal quote.
                </p>
              </div>

              {/* Variants */}
              <div>
                <p className="text-xs font-semibold text-[#171717] mb-2">
                  Select Size / Configuration Variant
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantIdx(idx);
                        setQty(1);
                      }}
                      className={`px-3.5 py-2 text-xs rounded-md border transition-colors ${
                        idx === selectedVariantIdx
                          ? 'border-[#C9A34E] bg-[#FAF8F3] text-[#171717] font-semibold'
                          : 'border-[#E8E4DC] text-[#737373] hover:border-[#C9A34E]'
                      }`}
                    >
                      {v.label} {v.stock <= 0 ? '(Out of Stock)' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity & Purchase Actions */}
              <div className="space-y-3 pt-2">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center border border-[#E8E4DC] rounded-md">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="px-3.5 py-2.5 text-sm hover:bg-[#FAF8F3]"
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="px-4 py-2.5 text-sm font-semibold tabular-nums">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.min(variant?.stock ?? 1, q + 1))}
                      className="px-3.5 py-2.5 text-sm hover:bg-[#FAF8F3]"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!inStock}
                    onClick={() => variant && addToCart(product.id, variant.id, qty, true)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#E50012] hover:bg-[#C80010] disabled:bg-[#E8E4DC] disabled:text-[#737373] text-white text-sm font-semibold transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {inStock ? 'Add to Cart' : 'Unavailable'}
                  </button>

                  <button
                    type="button"
                    disabled={!inStock}
                    onClick={() => {
                      if (variant && addToCart(product.id, variant.id, qty, false)) {
                        navigate('/checkout');
                      }
                    }}
                    className="px-5 py-3 rounded-md bg-[#171717] hover:bg-[#2c2c2c] disabled:bg-[#E8E4DC] disabled:text-[#737373] text-white text-sm font-semibold transition-colors"
                  >
                    Buy Now
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    className="p-3 rounded-md border border-[#E8E4DC] hover:border-[#C9A34E]"
                    aria-label="Save to wishlist"
                  >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#E50012] text-[#E50012]' : 'text-[#171717]'}`} />
                  </button>
                </div>

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#15803D] hover:underline pt-1"
                >
                  <MessageCircle className="w-4 h-4" /> Product Enquiry / Bulk Gift Information
                </Link>
              </div>
            </div>

            {/* Dynamic Catalogue Specifications */}
            <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
              <div className="px-6 py-4 bg-[#FAF8F3] border-b border-[#E8E4DC]">
                <h2 className="font-display text-lg font-semibold text-[#171717]">
                  Catalogue Specifications
                </h2>
              </div>
              <dl className="divide-y divide-[#E8E4DC] text-xs">
                {specs.map((spec) => (
                  <div key={spec.label} className="px-6 py-3 grid grid-cols-3 gap-4">
                    <dt className="text-[#737373] font-medium">{spec.label}</dt>
                    <dd className="col-span-2 text-[#171717] font-medium">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Delivery & Return Information */}
            <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-3 text-xs text-[#737373]">
              <h3 className="font-display text-base font-semibold text-[#171717]">
                Delivery & Return Overview (Demonstration)
              </h3>
              <p>
                Standard and Express simulated shipping options are available across India. Complimentary standard shipping applies on demonstration orders above ₹{db.business.freeShippingThreshold}.
              </p>
              <p>
                Eligible orders can submit return or cancellation requests directly from the Customer Account panel. See our{' '}
                <Link to="/shipping-policy" className="text-[#E50012] hover:underline">Shipping Policy</Link> and{' '}
                <Link to="/return-policy" className="text-[#E50012] hover:underline">Return Policy</Link>.
              </p>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 pt-10 border-t border-[#E8E4DC]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-semibold text-[#171717]">
                More in {product.categoryName}
              </h2>
              <Link
                to={`/shop?category=${product.categorySlug}`}
                className="text-xs font-semibold text-[#E50012] inline-flex items-center gap-1 hover:underline"
              >
                Explore category <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {recentProducts.length > 0 && (
          <section className="mt-12 pt-10 border-t border-[#E8E4DC]">
            <h2 className="font-display text-2xl font-semibold text-[#171717] mb-6">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Add-to-Cart Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-white border-t border-[#E8E4DC] px-4 py-2.5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#171717] truncate max-w-[160px]">{product.name}</p>
          <p className="text-sm font-bold text-[#171717] tabular-nums">{formatINR(variant?.price ?? 0)}</p>
        </div>
        <button
          type="button"
          disabled={!inStock}
          onClick={() => variant && addToCart(product.id, variant.id, qty, true)}
          className="px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold disabled:bg-[#E8E4DC] disabled:text-[#737373]"
        >
          {inStock ? 'Add to Cart' : 'Unavailable'}
        </button>
      </div>

      {/* Fullscreen Image Preview */}
      {fullscreenOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
          onClick={() => setFullscreenOpen(false)}
        >
          <button
            type="button"
            onClick={() => setFullscreenOpen(false)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white text-[#171717]"
            aria-label="Close fullscreen preview"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={product.image}
            alt={product.name}
            className="max-w-full max-h-[85vh] object-contain bg-white rounded-lg p-6"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </StorefrontLayout>
  );
}
