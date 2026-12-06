import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Heart, ShoppingBag, ArrowRight } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/format';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [variantIdx, setVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const variant = product.variants[variantIdx] ?? product.variants[0];
  const isWishlisted = wishlist.includes(product.id);
  const inStock = variant && variant.stock > 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.name}`}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg max-w-3xl w-full border border-[#E8E4DC] overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E8E4DC]">
          <div className="text-xs text-[#737373]">
            <span className="font-mono-num text-[#A38139]">{product.code}</span> · {product.categoryName}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-[#FAF8F3] text-[#737373] hover:text-[#171717]"
            aria-label="Close quick view"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-[#FAF8F3] p-8 flex items-center justify-center border-b md:border-b-0 md:border-r border-[#E8E4DC]">
            <img
              src={product.image}
              alt={`${product.code} ${product.name}`}
              className="w-full max-h-72 object-contain"
            />
          </div>

          <div className="p-6 flex flex-col justify-between gap-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#171717]">{product.name}</h2>
              <p className="mt-2 text-sm text-[#737373] leading-relaxed">{product.description}</p>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-2xl font-semibold text-[#171717] tabular-nums">
                  {formatINR(variant?.price ?? 0)}
                </span>
                {variant && variant.mrp > variant.price && (
                  <span className="text-sm text-[#737373] line-through tabular-nums">{formatINR(variant.mrp)}</span>
                )}
                <span className="text-xs text-[#737373] ml-1">(Demo Price)</span>
              </div>

              <div className="mt-4">
                <p className="text-xs font-medium text-[#171717] mb-2">Select Variant</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setVariantIdx(idx);
                        setQty(1);
                      }}
                      className={`px-3 py-1.5 text-xs rounded-md border transition-colors ${
                        idx === variantIdx
                          ? 'border-[#C9A34E] bg-[#FAF8F3] text-[#171717] font-semibold'
                          : 'border-[#E8E4DC] text-[#737373] hover:border-[#C9A34E]'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-xs text-[#737373]">
                <span>
                  Availability:{' '}
                  <strong className={inStock ? 'text-[#15803D]' : 'text-[#DC2626]'}>
                    {inStock ? `${variant.stock} in stock` : 'Out of Stock'}
                  </strong>
                </span>
                {product.gauge && <span>Gauge: {product.gauge}</span>}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#E8E4DC]">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-[#E8E4DC] rounded-md">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-sm hover:bg-[#FAF8F3]"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="px-3 py-2 text-sm tabular-nums font-medium">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(variant?.stock ?? 1, q + 1))}
                    className="px-3 py-2 text-sm hover:bg-[#FAF8F3]"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => {
                    if (variant && addToCart(product.id, variant.id, qty, true)) {
                      onClose();
                    }
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#E50012] hover:bg-[#C80010] disabled:bg-[#E8E4DC] disabled:text-[#737373] text-white text-sm font-semibold transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {inStock ? 'Add to Cart' : 'Out of Stock'}
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="p-2.5 rounded-md border border-[#E8E4DC] hover:border-[#C9A34E]"
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#E50012] text-[#E50012]' : 'text-[#171717]'}`} />
                </button>
              </div>

              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A38139] hover:text-[#171717]"
              >
                View full specifications & details <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
