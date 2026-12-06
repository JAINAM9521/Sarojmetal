import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Grid, List, X, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StorefrontLayout } from '../../components/StorefrontLayout';
import { ProductCard } from '../../components/ProductCard';
import { QuickViewModal } from '../../components/QuickViewModal';
import { Product } from '../../types';
import { getProductPriceRange, getProductTotalStock } from '../../utils/format';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'name-asc' | 'name-desc';

export function ShopPage({
  mode = 'shop',
}: {
  mode?: 'shop' | 'collections' | 'new-arrivals' | 'search';
}) {
  const { db } = useStore();
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || '';
  const initialQuery = searchParams.get('q') || '';

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [selectedGauge, setSelectedGauge] = useState('');
  const [selectedFinish, setSelectedFinish] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(7000);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(16);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const activeProducts = useMemo(() => db.products.filter((p) => p.isActive), [db.products]);

  const baseList = useMemo(() => {
    if (mode === 'new-arrivals') {
      return activeProducts.filter((p) => p.isNewArrival);
    }
    if (mode === 'collections' && slug) {
      return activeProducts.filter((p) => p.collections.includes(slug));
    }
    return activeProducts;
  }, [activeProducts, mode, slug]);

  // Applicable filter options derived from catalogue data
  const gauges = useMemo(
    () => Array.from(new Set(baseList.map((p) => p.gauge).filter(Boolean) as string[])).sort(),
    [baseList]
  );
  const finishes = useMemo(() => {
    const groups = ['Gold PVD', 'Hammered', 'Silver', 'Copper', 'Printed'];
    return groups.filter((g) =>
      baseList.some((p) => (p.finish || '').toLowerCase().includes(g.toLowerCase()))
    );
  }, [baseList]);

  const filtered = useMemo(() => {
    const q = (searchTerm || searchParams.get('q') || '').trim().toLowerCase();
    const cat = selectedCategory || searchParams.get('category') || '';

    const result = baseList.filter((p) => {
      if (cat && p.categorySlug !== cat) return false;
      if (selectedGauge && p.gauge !== selectedGauge) return false;
      if (selectedFinish && !(p.finish || '').toLowerCase().includes(selectedFinish.toLowerCase())) {
        return false;
      }
      if (inStockOnly && getProductTotalStock(p) <= 0) return false;
      const range = getProductPriceRange(p);
      if (range.min > maxPrice) return false;
      if (q) {
        const hay = `${p.code} ${p.name} ${p.categoryName} ${p.finish || ''} ${p.design || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return result.sort((a, b) => {
      if (sortBy === 'price-asc') return getProductPriceRange(a).min - getProductPriceRange(b).min;
      if (sortBy === 'price-desc') return getProductPriceRange(b).min - getProductPriceRange(a).min;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'newest') return Number(b.isNewArrival) - Number(a.isNewArrival);
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [baseList, searchTerm, searchParams, selectedCategory, selectedGauge, selectedFinish, inStockOnly, maxPrice, sortBy]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedGauge('');
    setSelectedFinish('');
    setInStockOnly(false);
    setMaxPrice(7000);
    setSearchParams({});
  };

  const activeCollection = slug ? db.collections.find((c) => c.slug === slug) : undefined;
  const activeCatObj = db.categories.find((c) => c.slug === (selectedCategory || searchParams.get('category')));

  const pageTitle =
    mode === 'new-arrivals'
      ? 'New Arrivals'
      : mode === 'collections' && activeCollection
      ? activeCollection.name
      : mode === 'collections'
      ? 'Signature Collections'
      : mode === 'search'
      ? 'Search Catalogue'
      : activeCatObj
      ? activeCatObj.name
      : 'All Kitchenware';

  const filterPanel = (
    <div className="space-y-6 text-xs">
      <div className="flex items-center justify-between pb-3 border-b border-[#E8E4DC]">
        <span className="font-semibold text-sm text-[#171717]">Filters</span>
        <button type="button" onClick={clearFilters} className="text-[#E50012] hover:underline font-medium">
          Clear All
        </button>
      </div>

      {/* Category Filter */}
      <div>
        <p className="font-semibold text-[#171717] mb-2">Category</p>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setSearchParams((prev) => {
                prev.delete('category');
                return prev;
              });
            }}
            className={`block w-full text-left py-1 ${
              !selectedCategory && !searchParams.get('category')
                ? 'font-semibold text-[#E50012]'
                : 'text-[#737373] hover:text-[#171717]'
            }`}
          >
            All Categories ({baseList.length})
          </button>
          {db.categories
            .filter((c) => c.isActive)
            .map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setSearchParams({ category: cat.slug });
                }}
                className={`block w-full text-left py-1 ${
                  (selectedCategory || searchParams.get('category')) === cat.slug
                    ? 'font-semibold text-[#E50012]'
                    : 'text-[#737373] hover:text-[#171717]'
                }`}
              >
                {cat.name}
              </button>
            ))}
        </div>
      </div>

      {/* Price Filter */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="font-semibold text-[#171717]">Max Demo Price</p>
          <span className="font-mono-num text-[#171717]">₹{maxPrice}</span>
        </div>
        <input
          type="range"
          min={500}
          max={7000}
          step={250}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#E50012]"
        />
      </div>

      {/* Gauge Filter */}
      {gauges.length > 0 && (
        <div>
          <p className="font-semibold text-[#171717] mb-2">Steel Gauge</p>
          <div className="flex flex-wrap gap-1.5">
            {gauges.map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGauge(selectedGauge === g ? '' : g)}
                className={`px-2.5 py-1 rounded border transition-colors ${
                  selectedGauge === g
                    ? 'border-[#C9A34E] bg-[#FAF8F3] font-semibold text-[#171717]'
                    : 'border-[#E8E4DC] text-[#737373]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Finish Filter */}
      {finishes.length > 0 && (
        <div>
          <p className="font-semibold text-[#171717] mb-2">Finish</p>
          <div className="flex flex-wrap gap-1.5">
            {finishes.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSelectedFinish(selectedFinish === f ? '' : f)}
                className={`px-2.5 py-1 rounded border transition-colors ${
                  selectedFinish === f
                    ? 'border-[#C9A34E] bg-[#FAF8F3] font-semibold text-[#171717]'
                    : 'border-[#E8E4DC] text-[#737373]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Availability */}
      <div>
        <label className="flex items-center gap-2 cursor-pointer text-[#171717]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-[#E50012]"
          />
          <span>In Stock Only</span>
        </label>
      </div>
    </div>
  );

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#737373] mb-4 flex items-center gap-2" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-[#171717]">Home</Link>
          <span>/</span>
          <span className="text-[#171717] font-medium">{pageTitle}</span>
        </nav>

        {/* Collections Overview strip on /collections */}
        {mode === 'collections' && !slug && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
            {db.collections.filter((c) => c.isActive).map((col) => (
              <Link
                key={col.id}
                to={`/collections/${col.slug}`}
                className="bg-white border border-[#E8E4DC] rounded-lg p-4 hover:border-[#C9A34E] transition-colors"
              >
                <div className="aspect-[4/3] mb-3 flex items-center justify-center">
                  <img src={col.image} alt={col.name} className="w-full h-full object-contain" />
                </div>
                <p className="text-[10px] uppercase tracking-wider text-[#A38139]">{col.subtitle}</p>
                <h2 className="font-display text-base font-semibold text-[#171717]">{col.name}</h2>
              </Link>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-[#E8E4DC]">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717]">{pageTitle}</h1>
            <p className="text-xs text-[#737373] mt-1 tabular-nums">
              Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} products · Demonstration INR prices
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search SKU or name..."
                className="pl-9 pr-3 py-2 text-xs bg-white border border-[#E8E4DC] rounded-md focus:outline-none focus:border-[#C9A34E] w-48 sm:w-60"
              />
            </div>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-white border border-[#E8E4DC] rounded-md"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-3 py-2 text-xs bg-white border border-[#E8E4DC] rounded-md focus:outline-none focus:border-[#C9A34E]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
            </select>

            <div className="hidden sm:inline-flex border border-[#E8E4DC] rounded-md bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-[#171717] text-white' : 'text-[#737373]'}`}
                aria-label="Grid view"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-[#171717] text-white' : 'text-[#737373]'}`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E8E4DC] rounded-lg p-5 h-fit sticky top-24">
            {filterPanel}
          </aside>

          <div className="lg:col-span-9">
            {filtered.length === 0 ? (
              <div className="bg-white border border-[#E8E4DC] rounded-lg p-12 text-center space-y-3">
                <p className="font-display text-xl text-[#171717]">No matching products found</p>
                <p className="text-sm text-[#737373]">
                  Try adjusting your search query or clearing active filters.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-5 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold hover:bg-[#C80010]"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6'
                      : 'space-y-4'
                  }
                >
                  {filtered.slice(0, visibleCount).map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      layout={viewMode}
                      onQuickView={setQuickViewProduct}
                    />
                  ))}
                </div>

                {visibleCount < filtered.length && (
                  <div className="mt-10 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 12)}
                      className="px-6 py-3 rounded-md border border-[#171717] text-xs font-semibold text-[#171717] hover:bg-white transition-colors"
                    >
                      Load More Products ({filtered.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/45" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <span className="font-display text-lg font-semibold">Filter Products</span>
              <button type="button" onClick={() => setMobileFilterOpen(false)} aria-label="Close filters">
                <X className="w-5 h-5" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </StorefrontLayout>
  );
}
