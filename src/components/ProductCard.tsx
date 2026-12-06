import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatINR, getProductPriceRange, getProductTotalStock } from '../utils/format';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
  layout?: 'grid' | 'list';
}

export function ProductCard({ product, onQuickView, layout = 'grid' }: ProductCardProps) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const isWishlisted = wishlist.includes(product.id);
  const selectedVariant = product.variants[selectedVariantIdx] ?? product.variants[0];
  const totalStock = getProductTotalStock(product);
  const priceRange = getProductPriceRange(product);

  const stockLabel =
    !selectedVariant || selectedVariant.stock <= 0
      ? 'Out of Stock'
      : selectedVariant.stock <= selectedVariant.lowStockThreshold
      ? 'Low Stock'
      : 'In Stock';

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!selectedVariant) return;
    addToCart(product.id, selectedVariant.id, 1, true);
  };

  if (layout === 'list') {
    return (
      <article className="group bg-white border border-[#E8E4DC] rounded-lg overflow-hidden flex flex-col sm:flex-row transition-shadow duration-200 hover:shadow-md">
        <Link
          to={`/product/${product.slug}`}
          className="sm:w-64 aspect-[4/3] sm:aspect-auto bg-white p-5 flex items-center justify-center shrink-0 border-b sm:border-b-0 sm:border-r border-[#E8E4DC]"
        >
          <img
            src={product.image}
            alt={`${product.code} ${product.name}`}
            loading="lazy"
            className="w-full h-48 object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-3 text-xs text-[#737373]">
              <span className="font-mono-num uppercase tracking-wider text-[#A38139]">{product.code}</span>
              <span>
                {product.categoryName} · {stockLabel}
              </span>
            </div>
            <Link to={`/product/${product.slug}`} className="block mt-1.5">
              <h3 className="font-display text-xl font-semibold text-[#171717] group-hover:text-[#E50012] transition-colors">
                {product.name}
              </h3>
            </Link>
            <p className="mt-2 text-sm text-[#737373] line-clamp-2">{product.description}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {product.variants.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantIdx(idx)}
                  className={`px-2.5 py-1 text-xs rounded border transition-colors whitespace-nowrap ${
                    idx === selectedVariantIdx
                      ? 'border-[#C9A34E] bg-[#FAF8F3] text-[#171717] font-medium'
                      : 'border-[#E8E4DC] text-[#737373] hover:border-[#C9A34E]/60'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E8E4DC]">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-semibold text-[#171717] tabular-nums">
                  {formatINR(selectedVariant?.price ?? priceRange.min)}
                </span>
                {selectedVariant && selectedVariant.mrp > selectedVariant.price && (
                  <span className="text-xs text-[#737373] line-through tabular-nums">
                    {formatINR(selectedVariant.mrp)}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-[#737373]">Demo Retail Price</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="p-2.5 rounded-md border border-[#E8E4DC] hover:border-[#C9A34E] text-[#171717] transition-colors"
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#E50012] text-[#E50012]' : ''}`} />
              </button>
              {onQuickView && (
                <button
                  type="button"
                  onClick={() => onQuickView(product)}
                  className="p-2.5 rounded-md border border-[#E8E4DC] hover:border-[#C9A34E] text-[#171717] transition-colors"
                  aria-label="Quick view"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={handleQuickAdd}
                disabled={!selectedVariant || selectedVariant.stock <= 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#E50012] hover:bg-[#C80010] disabled:bg-[#E8E4DC] disabled:text-[#737373] text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-4 h-4" />
                {selectedVariant && selectedVariant.stock > 0 ? 'Add to Cart' : 'Unavailable'}
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-white border border-[#E8E4DC] rounded-lg overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative bg-white aspect-[4/3] p-5 border-b border-[#E8E4DC] flex items-center justify-center overflow-hidden">
        <Link to={`/product/${product.slug}`} className="w-full h-full flex items-center justify-center">
          <img
            src={product.image}
            alt={`${product.code} ${product.name}`}
            loading="lazy"
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Subtle single text label (no pill badge spam) */}
        {product.isNewArrival && (
          <span className="absolute top-3 left-3 text-[11px] font-medium tracking-wide uppercase text-[#A38139]">
            New Arrival
          </span>
        )}

        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            className="w-9 h-9 rounded-md bg-white/95 border border-[#E8E4DC] flex items-center justify-center text-[#171717] hover:border-[#C9A34E] transition-colors"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#E50012] text-[#E50012]' : ''}`} />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="w-9 h-9 rounded-md bg-white/95 border border-[#E8E4DC] flex items-center justify-center text-[#171717] hover:border-[#C9A34E] transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100"
              aria-label={`Quick view ${product.name}`}
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#737373]">
            <span className="font-mono-num uppercase tracking-wider text-[#A38139]">{product.code}</span>
            <span className={totalStock <= 0 ? 'text-[#DC2626]' : totalStock <= 5 ? 'text-[#D97706]' : 'text-[#15803D]'}>
              {stockLabel}
            </span>
          </div>
          <Link to={`/product/${product.slug}`} className="block mt-1">
            <h3 className="font-display text-base font-semibold text-[#171717] group-hover:text-[#E50012] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-xs text-[#737373] line-clamp-1">
            {product.categoryName}
            {product.gauge ? ` · ${product.gauge}` : ''}
            {product.variants.length > 1 ? ` · ${product.variants.length} Options` : ''}
          </p>
        </div>

        <div className="pt-2 border-t border-[#E8E4DC] flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-semibold text-[#171717] tabular-nums">
                {formatINR(selectedVariant?.price ?? priceRange.min)}
              </span>
              {selectedVariant && selectedVariant.mrp > selectedVariant.price && (
                <span className="text-[11px] text-[#737373] line-through tabular-nums">
                  {formatINR(selectedVariant.mrp)}
                </span>
              )}
            </div>
            <span className="text-[10px] text-[#737373] block">Demo Price</span>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!selectedVariant || selectedVariant.stock <= 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-[#E50012] hover:bg-[#C80010] disabled:bg-[#E8E4DC] disabled:text-[#737373] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {selectedVariant && selectedVariant.stock > 0 ? 'Add' : 'Out'}
          </button>
        </div>
      </div>
    </article>
  );
}
