import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Download, FileText } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { StorefrontLayout } from '../../components/StorefrontLayout';
import { ProductCard } from '../../components/ProductCard';
import { QuickViewModal } from '../../components/QuickViewModal';
import { Product } from '../../types';

export function HomePage() {
  const { db } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeCollectionTab, setActiveCollectionTab] = useState(
    db.collections[0]?.slug || 'designer-canisters'
  );
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const slides = db.website.heroSlides;
  const activeSlide = slides[slideIdx] ?? slides[0];

  const activeProducts = useMemo(() => db.products.filter((p) => p.isActive), [db.products]);
  const featuredProducts = useMemo(
    () => activeProducts.filter((p) => p.isFeatured).slice(0, 8),
    [activeProducts]
  );
  const newArrivals = useMemo(
    () => activeProducts.filter((p) => p.isNewArrival).slice(0, 4),
    [activeProducts]
  );

  const heroProducts = useMemo(() => {
    if (!activeSlide) return [];
    return activeSlide.featuredCodes
      .map((code) => activeProducts.find((p) => p.code.toLowerCase() === code.toLowerCase()))
      .filter((p): p is Product => Boolean(p));
  }, [activeProducts, activeSlide]);

  const activeCollection = db.collections.find((c) => c.slug === activeCollectionTab) ?? db.collections[0];
  const collectionProducts = useMemo(
    () => activeProducts.filter((p) => p.collections.includes(activeCollectionTab)).slice(0, 4),
    [activeProducts, activeCollectionTab]
  );

  return (
    <StorefrontLayout>
      {/* Section C: Editorial Hero */}
      <section className="bg-white border-b border-[#E8E4DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide?.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A38139]">
                    {activeSlide?.kicker}
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.1] text-[#171717] text-balance">
                    {activeSlide?.title}
                  </h1>
                  <p className="text-base text-[#737373] leading-relaxed max-w-xl">
                    {activeSlide?.subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={activeSlide?.ctaLink || '/shop'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#E50012] hover:bg-[#C80010] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  {activeSlide?.ctaLabel || 'Explore Collection'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/catalogue"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-md border border-[#171717] text-[#171717] hover:bg-[#FAF8F3] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  View Catalogue
                </Link>
              </div>

              {/* Manual Slider Controls */}
              <div className="flex items-center gap-4 pt-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSlideIdx((i) => (i - 1 + slides.length) % slides.length)}
                    className="p-2 rounded-md border border-[#E8E4DC] hover:border-[#C9A34E] text-[#171717]"
                    aria-label="Previous hero slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                    className="p-2 rounded-md border border-[#E8E4DC] hover:border-[#C9A34E] text-[#171717]"
                    aria-label="Next hero slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === slideIdx ? 'w-8 bg-[#E50012]' : 'w-3 bg-[#E8E4DC] hover:bg-[#C9A34E]'
                      }`}
                      aria-label={`Go to slide ${idx + 1}: ${s.kicker}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Composed Authentic Catalogue Product Grid */}
            <div className="lg:col-span-6">
              <div className="bg-[#FAF8F3] border border-[#E8E4DC] rounded-lg p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-4">
                  {heroProducts.map((prod) => (
                    <Link
                      key={prod.id}
                      to={`/product/${prod.slug}`}
                      className="group bg-white border border-[#E8E4DC] rounded-md p-4 hover:border-[#C9A34E] transition-colors flex flex-col justify-between"
                    >
                      <div className="aspect-[4/3] flex items-center justify-center">
                        <img
                          src={prod.image}
                          alt={`${prod.code} ${prod.name}`}
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="pt-3 mt-2 border-t border-[#E8E4DC]">
                        <span className="text-[10px] font-mono-num uppercase text-[#A38139]">{prod.code}</span>
                        <p className="text-xs font-semibold text-[#171717] truncate">{prod.name}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section D: Shop by Category */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A38139]">
              Catalogue Range
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#171717] mt-1">
              Shop by Category
            </h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-[#E50012] hover:underline inline-flex items-center gap-1">
            Browse all 43 products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {db.categories
            .filter((c) => c.isActive)
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((cat) => {
              const count = activeProducts.filter((p) => p.categorySlug === cat.slug).length;
              return (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.slug}`}
                  className="group bg-white border border-[#E8E4DC] rounded-lg p-4 hover:border-[#C9A34E] hover:shadow-sm transition-all flex flex-col justify-between"
                >
                  <div className="aspect-[4/3] bg-white flex items-center justify-center mb-3">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="border-t border-[#E8E4DC] pt-2.5">
                    <h3 className="font-display text-sm font-semibold text-[#171717] group-hover:text-[#E50012]">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#737373] mt-0.5 tabular-nums">{count} Designs</p>
                  </div>
                </Link>
              );
            })}
        </div>
      </section>

      {/* Section E: Featured Products */}
      <section className="py-14 bg-white border-y border-[#E8E4DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A38139]">
                Curated Highlights
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#171717] mt-1">
                Featured Kitchenware
              </h2>
            </div>
            <Link to="/shop" className="text-sm font-semibold text-[#E50012] hover:underline inline-flex items-center gap-1">
              View full shop <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((prod) => (
              <ProductCard
                key={prod.id}
                product={prod}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Section F: Signature Collections */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A38139]">
              Signature Finishes
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#171717] mt-1">
              Explore Signature Collections
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {db.collections
              .filter((c) => c.isActive)
              .map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setActiveCollectionTab(col.slug)}
                  className={`px-4 py-2 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap ${
                    activeCollectionTab === col.slug
                      ? 'bg-[#171717] text-white border-[#171717]'
                      : 'bg-white text-[#171717] border-[#E8E4DC] hover:border-[#C9A34E]'
                  }`}
                >
                  {col.name}
                </button>
              ))}
          </div>
        </div>

        {activeCollection && (
          <div className="bg-white border border-[#E8E4DC] rounded-lg p-6 mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs text-[#A38139] uppercase tracking-wider font-semibold">
                {activeCollection.subtitle}
              </p>
              <h3 className="font-display text-2xl font-semibold text-[#171717] mt-1">
                {activeCollection.name}
              </h3>
              <p className="text-sm text-[#737373] mt-1">{activeCollection.description}</p>
            </div>
            <Link
              to={`/collections/${activeCollection.slug}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#171717] text-xs font-semibold text-[#171717] hover:bg-[#FAF8F3] whitespace-nowrap"
            >
              Open Collection <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {collectionProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} onQuickView={setQuickViewProduct} />
          ))}
        </div>
      </section>

      {/* Section G: New Arrivals */}
      <section className="py-14 bg-white border-y border-[#E8E4DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A38139]">
                Latest Additions
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#171717] mt-1">
                New Arrivals
              </h2>
            </div>
            <Link to="/new-arrivals" className="text-sm font-semibold text-[#E50012] hover:underline inline-flex items-center gap-1">
              See all new arrivals <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((prod) => (
              <ProductCard key={prod.id} product={prod} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        </div>
      </section>

      {/* Section H & I: Brand Story + Catalogue Showcase */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 bg-white border border-[#E8E4DC] rounded-lg p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A38139]">
                Brand Introduction
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#171717]">
                {db.website.brandStoryTitle}
              </h2>
              <p className="text-sm text-[#737373] leading-relaxed">{db.website.brandStoryBody}</p>
            </div>
            <div className="pt-4 border-t border-[#E8E4DC] flex flex-wrap gap-3">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#171717] text-white text-xs font-semibold hover:bg-[#2c2c2c]"
              >
                About Saroj Metal <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#E8E4DC] text-[#171717] text-xs font-semibold hover:border-[#C9A34E]"
              >
                Customer Support
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#E8E4DC] rounded-lg p-8 flex flex-col justify-between gap-6">
            <div className="grid grid-cols-2 gap-4 items-center">
              <img
                src="/assets/catalogue/page-1.png"
                alt="Saroj Metal Leaflet Page 1 Preview"
                className="w-full h-48 object-contain border border-[#E8E4DC] rounded bg-[#FAF8F3] p-1"
              />
              <img
                src="/assets/catalogue/page-2.png"
                alt="Saroj Metal Leaflet Page 2 Preview"
                className="w-full h-48 object-contain border border-[#E8E4DC] rounded bg-[#FAF8F3] p-1"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E8E4DC]">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#171717]">
                  Official Product Catalogue
                </h3>
                <p className="text-xs text-[#737373] mt-0.5">
                  43 product entries across 2 leaflet pages — Saroj Metal, Mumbai.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to="/catalogue"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-[#171717] text-xs font-semibold text-[#171717] hover:bg-[#FAF8F3]"
                >
                  <FileText className="w-4 h-4" /> View Leaflet
                </Link>
                <a
                  href="/assets/catalogue/Saroj_Metal_Leaflet.pdf"
                  download="Saroj_Metal_Leaflet.pdf"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#E50012] text-white text-xs font-semibold hover:bg-[#C80010]"
                >
                  <Download className="w-4 h-4" /> Download PDF
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </StorefrontLayout>
  );
}
