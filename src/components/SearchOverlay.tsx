import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getProductPriceRange } from '../utils/format';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
  const { db } = useStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const active = db.products.filter((p) => p.isActive);
    if (!q) return active.slice(0, 6);
    return active
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          (p.finish && p.finish.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [db.products, query]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClose();
    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-16 px-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Search catalogue"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-lg border border-[#E8E4DC] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex items-center gap-3 px-5 py-4 border-b border-[#E8E4DC]">
          <Search className="w-5 h-5 text-[#737373] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product name, code (e.g. SM 01, SM 77), or category..."
            className="flex-1 text-sm text-[#171717] placeholder:text-[#737373] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-[#737373] hover:text-[#171717]"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md hover:bg-[#FAF8F3] text-[#737373]"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        <div className="max-h-96 overflow-y-auto p-4 divide-y divide-[#E8E4DC]">
          {matches.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#737373]">
              No products matched “{query}”. Try searching SM 01, Gold PVD, Canister, or Thali.
            </p>
          ) : (
            matches.map((p) => {
              const range = getProductPriceRange(p);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate(`/product/${p.slug}`);
                  }}
                  className="w-full flex items-center gap-4 py-3 px-2 hover:bg-[#FAF8F3] rounded-md text-left transition-colors"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-14 h-12 object-contain bg-white border border-[#E8E4DC] rounded p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-[#737373]">
                      <span className="font-mono-num text-[#A38139]">{p.code}</span> · {p.categoryName}
                    </div>
                    <div className="text-sm font-semibold text-[#171717] truncate">{p.name}</div>
                  </div>
                  <span className="text-sm font-semibold text-[#171717] tabular-nums shrink-0">
                    {formatINR(range.min)}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-5 py-3 bg-[#FAF8F3] border-t border-[#E8E4DC] flex items-center justify-between text-xs">
          <span className="text-[#737373]">Showing {matches.length} catalogue results</span>
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/search?q=${encodeURIComponent(query.trim())}`);
            }}
            className="inline-flex items-center gap-1 font-semibold text-[#E50012] hover:underline"
          >
            View all results <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
