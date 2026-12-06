import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { ADMIN_SIDEBAR_LINKS } from './adminNav';
import { formatDateTime, formatINR, getProductPriceRange, getProductTotalStock } from '../../utils/format';
import { ProductVariant } from '../../types';

export function AdminProductsPage() {
  const { db, updateProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const filtered = db.products.filter((p) => {
    if (catFilter && p.categorySlug !== catFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.code.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <DashboardLayout
      role="admin"
      title={`Products (${db.products.length})`}
      breadcrumb="Admin / Products"
      links={ADMIN_SIDEBAR_LINKS}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SKU or product name..."
                className="pl-9 pr-3 py-2 text-xs bg-white border border-[#E8E4DC] rounded-md w-60"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white border border-[#E8E4DC] rounded-md"
            >
              <option value="">All Categories</option>
              {db.categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#E50012] text-white text-xs font-semibold hover:bg-[#C80010]"
          >
            <Plus className="w-4 h-4" /> Add New Product
          </Link>
        </div>

        <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
                <tr>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Demo Price</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Flags</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E4DC]">
                {filtered.map((p) => {
                  const range = getProductPriceRange(p);
                  const totalStock = getProductTotalStock(p);
                  return (
                    <tr key={p.id} className="hover:bg-[#FAF8F3]/60">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt={p.name} className="w-10 h-10 object-contain border border-[#E8E4DC] rounded p-0.5 bg-white shrink-0" />
                          <span className="font-semibold text-[#171717]">{p.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono-num text-[#A38139]">{p.code}</td>
                      <td className="py-3 px-4 text-[#737373]">{p.categoryName}</td>
                      <td className="py-3 px-4 tabular-nums font-semibold">
                        {formatINR(range.min)}
                        {range.max > range.min ? ` – ${formatINR(range.max)}` : ''}
                      </td>
                      <td className="py-3 px-4 tabular-nums">{totalStock}</td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => updateProduct(p.id, { isActive: !p.isActive })}
                            className={`px-2 py-0.5 rounded border text-[11px] ${
                              p.isActive ? 'border-[#15803D] text-[#15803D]' : 'border-[#DC2626] text-[#DC2626]'
                            }`}
                          >
                            {p.isActive ? 'Active' : 'Inactive'}
                          </button>
                          <button
                            type="button"
                            onClick={() => updateProduct(p.id, { isFeatured: !p.isFeatured })}
                            className={`px-2 py-0.5 rounded border text-[11px] ${
                              p.isFeatured ? 'border-[#C9A34E] bg-[#FAF8F3] text-[#171717]' : 'border-[#E8E4DC] text-[#737373]'
                            }`}
                          >
                            Featured
                          </button>
                          <button
                            type="button"
                            onClick={() => updateProduct(p.id, { isNewArrival: !p.isNewArrival })}
                            className={`px-2 py-0.5 rounded border text-[11px] ${
                              p.isNewArrival ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#E8E4DC] text-[#737373]'
                            }`}
                          >
                            New
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            to={`/admin/products/${p.id}/edit`}
                            className="p-1.5 rounded border border-[#E8E4DC] hover:border-[#C9A34E]"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTargetId(p.id)}
                            className="p-1.5 rounded border border-[#E8E4DC] hover:border-[#DC2626] text-[#DC2626]"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {deleteTargetId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-6 border border-[#E8E4DC] space-y-4 text-xs">
            <h3 className="text-base font-semibold text-[#171717]">Delete Product?</h3>
            <p className="text-[#737373]">
              Are you sure you want to remove this product from the demonstration catalogue?
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeleteTargetId(null)} className="px-4 py-2 rounded border border-[#E8E4DC]">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(deleteTargetId);
                  setDeleteTargetId(null);
                }}
                className="px-4 py-2 rounded bg-[#DC2626] text-white font-semibold"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export function AdminProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { db, addProduct, updateProduct } = useStore();
  const existing = id ? db.products.find((p) => p.id === id) : undefined;

  const [name, setName] = useState(existing?.name || '');
  const [code, setCode] = useState(existing?.code || '');
  const [categorySlug, setCategorySlug] = useState(existing?.categorySlug || db.categories[0]?.slug || 'canisters');
  const [collections, setCollections] = useState<string[]>(existing?.collections || []);
  const [image, setImage] = useState(existing?.image || '/assets/products/SM01.png');
  const [description, setDescription] = useState(existing?.description || '');
  const [material, setMaterial] = useState(existing?.material || 'Stainless Steel');
  const [gauge, setGauge] = useState(existing?.gauge || '');
  const [diameter, setDiameter] = useState(existing?.diameter || '');
  const [height, setHeight] = useState(existing?.height || '');
  const [weight, setWeight] = useState(existing?.weight || '');
  const [capacity, setCapacity] = useState(existing?.capacity || '');
  const [finish, setFinish] = useState(existing?.finish || '');
  const [design, setDesign] = useState(existing?.design || '');
  const [pieces, setPieces] = useState(existing?.pieces || '');
  const [setContents, setSetContents] = useState(existing?.setContents || '');
  const [hsnCode, setHsnCode] = useState(existing?.hsnCode || '');
  const [gstRate, setGstRate] = useState(existing?.gstRate ?? 12);
  const [minOrderQty, setMinOrderQty] = useState(existing?.minOrderQty ?? 1);
  const [isFeatured, setIsFeatured] = useState(existing?.isFeatured ?? false);
  const [isNewArrival, setIsNewArrival] = useState(existing?.isNewArrival ?? false);
  const [isActive, setIsActive] = useState(existing?.isActive ?? true);
  const [variants, setVariants] = useState<ProductVariant[]>(
    existing?.variants || [
      { id: `var-${Date.now()}`, label: 'Standard', mrp: 1299, price: 999, stock: 20, lowStockThreshold: 5 },
    ]
  );
  const [error, setError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !code.trim()) {
      setError('Product Name and SKU Code are required.');
      return;
    }
    const cat = db.categories.find((c) => c.slug === categorySlug);
    const payload = {
      name: name.trim(),
      code: code.trim(),
      categorySlug,
      categoryName: cat?.name || 'Kitchenware',
      collections,
      image: image.trim() || '/assets/products/SM01.png',
      description: description.trim(),
      material: material.trim() || undefined,
      gauge: gauge.trim() || undefined,
      diameter: diameter.trim() || undefined,
      height: height.trim() || undefined,
      weight: weight.trim() || undefined,
      capacity: capacity.trim() || undefined,
      finish: finish.trim() || undefined,
      design: design.trim() || undefined,
      pieces: pieces.trim() || undefined,
      setContents: setContents.trim() || undefined,
      hsnCode: hsnCode.trim() || undefined,
      gstRate,
      minOrderQty,
      isFeatured,
      isNewArrival,
      isActive,
      variants,
    };

    if (existing) {
      const res = updateProduct(existing.id, payload);
      if (!res.ok) {
        setError(res.error || 'Update failed.');
        return;
      }
    } else {
      const res = addProduct(payload);
      if (!res.ok) {
        setError(res.error || 'Could not create product.');
        return;
      }
    }
    navigate('/admin/products');
  };

  return (
    <DashboardLayout
      role="admin"
      title={existing ? `Edit ${existing.code}` : 'Add New Product'}
      breadcrumb="Admin / Products / Form"
      links={ADMIN_SIDEBAR_LINKS}
    >
      <form onSubmit={handleSave} className="bg-white border border-[#E8E4DC] rounded-lg p-6 space-y-6 text-xs">
        {error && <div className="p-3 rounded bg-[#DC2626]/5 text-[#DC2626] border border-[#DC2626]/30">{error}</div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block font-medium mb-1">Product Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Product Code / SKU *</label>
            <input type="text" value={code} onChange={(e) => setCode(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md font-mono-num" />
          </div>
          <div>
            <label className="block font-medium mb-1">Category</label>
            <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md">
              {db.categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">Material</label>
            <input type="text" value={material} onChange={(e) => setMaterial(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Gauge</label>
            <input type="text" value={gauge} onChange={(e) => setGauge(e.target.value)} placeholder="e.g. 18G, 16G" className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Capacity</label>
            <input type="text" value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Diameter</label>
            <input type="text" value={diameter} onChange={(e) => setDiameter(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Height</label>
            <input type="text" value={height} onChange={(e) => setHeight(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Weight (Optional)</label>
            <input type="text" value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Finish</label>
            <input type="text" value={finish} onChange={(e) => setFinish(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Design</label>
            <input type="text" value={design} onChange={(e) => setDesign(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Number of Pieces</label>
            <input type="text" value={pieces} onChange={(e) => setPieces(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-medium mb-1">Set Contents</label>
            <input type="text" value={setContents} onChange={(e) => setSetContents(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Image Path / URL</label>
            <input type="text" value={image} onChange={(e) => setImage(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">HSN Code (Optional Placeholder)</label>
            <input type="text" value={hsnCode} onChange={(e) => setHsnCode(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">GST Rate (%)</label>
            <input type="number" value={gstRate} onChange={(e) => setGstRate(Number(e.target.value))} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div>
            <label className="block font-medium mb-1">Min Order Qty</label>
            <input type="number" min={1} value={minOrderQty} onChange={(e) => setMinOrderQty(Number(e.target.value))} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
        </div>

        <div>
          <label className="block font-medium mb-1">Description</label>
          <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
        </div>

        <div>
          <p className="font-medium mb-2">Assign Collections</p>
          <div className="flex flex-wrap gap-3">
            {db.collections.map((c) => (
              <label key={c.id} className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={collections.includes(c.slug)}
                  onChange={(e) =>
                    setCollections((prev) =>
                      e.target.checked ? [...prev, c.slug] : prev.filter((s) => s !== c.slug)
                    )
                  }
                />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Variants Editor */}
        <div className="space-y-3 pt-4 border-t border-[#E8E4DC]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Variants & Demo Pricing (INR)</h2>
            <button
              type="button"
              onClick={() =>
                setVariants((v) => [
                  ...v,
                  { id: `var-${Date.now()}`, label: 'New Size', mrp: 1499, price: 1199, stock: 10, lowStockThreshold: 5 },
                ])
              }
              className="px-3 py-1.5 rounded border border-[#171717] font-semibold"
            >
              + Add Variant
            </button>
          </div>
          {variants.map((v, idx) => (
            <div key={v.id} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-end bg-[#FAF8F3] p-3 rounded border border-[#E8E4DC]">
              <div className="col-span-2">
                <label className="block text-[11px] text-[#737373] mb-1">Variant Label</label>
                <input
                  type="text"
                  value={v.label}
                  onChange={(e) =>
                    setVariants((list) => list.map((it, i) => (i === idx ? { ...it, label: e.target.value } : it)))
                  }
                  className="w-full px-2.5 py-1.5 bg-white border border-[#E8E4DC] rounded"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#737373] mb-1">MRP (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={v.mrp}
                  onChange={(e) =>
                    setVariants((list) => list.map((it, i) => (i === idx ? { ...it, mrp: Number(e.target.value) } : it)))
                  }
                  className="w-full px-2.5 py-1.5 bg-white border border-[#E8E4DC] rounded"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#737373] mb-1">Selling Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={v.price}
                  onChange={(e) =>
                    setVariants((list) => list.map((it, i) => (i === idx ? { ...it, price: Number(e.target.value) } : it)))
                  }
                  className="w-full px-2.5 py-1.5 bg-white border border-[#E8E4DC] rounded"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#737373] mb-1">Stock</label>
                <input
                  type="number"
                  min={0}
                  value={v.stock}
                  onChange={(e) =>
                    setVariants((list) =>
                      list.map((it, i) => (i === idx ? { ...it, stock: Math.max(0, Number(e.target.value)) } : it))
                    )
                  }
                  className="w-full px-2.5 py-1.5 bg-white border border-[#E8E4DC] rounded"
                />
              </div>
              <div className="flex justify-end">
                {variants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setVariants((list) => list.filter((_, i) => i !== idx))}
                    className="px-2.5 py-1.5 text-[#DC2626] hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} /> Active on Storefront
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Featured Product
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={isNewArrival} onChange={(e) => setIsNewArrival(e.target.checked)} /> New Arrival
          </label>
        </div>

        <div className="flex gap-3 pt-4 border-t border-[#E8E4DC]">
          <button type="submit" className="px-6 py-2.5 rounded-md bg-[#E50012] text-white font-semibold hover:bg-[#C80010]">
            Save Product
          </button>
          <button type="button" onClick={() => navigate('/admin/products')} className="px-5 py-2.5 rounded-md border border-[#E8E4DC]">
            Cancel
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}

export function AdminCategoriesPage() {
  const { db, addCategory, updateCategory, deleteCategory } = useStore();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [image, setImage] = useState('/assets/products/SM01.png');
  const [err, setErr] = useState('');
  const [reassignSlug, setReassignSlug] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    addCategory({
      name: name.trim(),
      slug,
      description: desc.trim(),
      image,
      isActive: true,
      displayOrder: db.categories.length + 1,
    });
    setName('');
    setDesc('');
  };

  return (
    <DashboardLayout role="admin" title="Categories" breadcrumb="Admin / Categories" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        {err && <div className="p-3 rounded bg-[#DC2626]/5 text-[#DC2626] border border-[#DC2626]/30">{err}</div>}

        <form onSubmit={handleAdd} className="bg-white border border-[#E8E4DC] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block font-medium mb-1">Category Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-medium mb-1">Description</label>
            <input type="text" value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full px-3 py-2 border border-[#E8E4DC] rounded-md" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-md bg-[#E50012] text-white font-semibold">
            Add Category
          </button>
        </form>

        <div className="bg-white border border-[#E8E4DC] rounded-lg p-4 flex items-center gap-3">
          <span className="text-[#737373]">Reassign products to (before deleting non-empty category):</span>
          <select value={reassignSlug} onChange={(e) => setReassignSlug(e.target.value)} className="px-3 py-1.5 border border-[#E8E4DC] rounded">
            <option value="">None (block deletion if non-empty)</option>
            {db.categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
              <tr>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Products</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E4DC]">
              {db.categories.map((c) => {
                const count = db.products.filter((p) => p.categorySlug === c.slug).length;
                return (
                  <tr key={c.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#171717]">{c.name}</p>
                      <p className="text-[#737373]">{c.description}</p>
                    </td>
                    <td className="py-3 px-4 tabular-nums">{count}</td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => updateCategory(c.id, { isActive: !c.isActive })}
                        className={`px-2 py-0.5 rounded border ${c.isActive ? 'border-[#15803D] text-[#15803D]' : 'border-[#DC2626] text-[#DC2626]'}`}
                      >
                        {c.isActive ? 'Active' : 'Hidden'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          const res = deleteCategory(c.id, reassignSlug && reassignSlug !== c.slug ? reassignSlug : undefined);
                          if (!res.ok) setErr(res.error || 'Could not delete category.');
                          else setErr('');
                        }}
                        className="text-[#DC2626] hover:underline font-semibold"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}

export function AdminCollectionsPage() {
  const { db, addCollection, updateCollection, deleteCollection } = useStore();
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [desc, setDesc] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCollection({
      name: name.trim(),
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      subtitle: subtitle.trim() || 'Signature Range',
      description: desc.trim(),
      image: '/assets/products/SM75.png',
      isActive: true,
    });
    setName('');
    setSubtitle('');
    setDesc('');
  };

  return (
    <DashboardLayout role="admin" title="Collections" breadcrumb="Admin / Collections" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        <form onSubmit={handleAdd} className="bg-white border border-[#E8E4DC] rounded-lg p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <input type="text" placeholder="Collection Name" value={name} onChange={(e) => setName(e.target.value)} required className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
          <input type="text" placeholder="Subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
          <input type="text" placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} className="px-3 py-2 border border-[#E8E4DC] rounded-md" />
          <button type="submit" className="px-4 py-2 rounded-md bg-[#E50012] text-white font-semibold">Add Collection</button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {db.collections.map((col) => {
            const count = db.products.filter((p) => p.collections.includes(col.slug)).length;
            return (
              <div key={col.id} className="bg-white border border-[#E8E4DC] rounded-lg p-5 flex justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[11px] uppercase text-[#A38139] font-semibold">{col.subtitle}</p>
                  <p className="font-display text-lg font-semibold text-[#171717]">{col.name}</p>
                  <p className="text-[#737373]">{col.description}</p>
                  <p className="text-[#171717] font-medium pt-1">{count} assigned products</p>
                </div>
                <div className="flex flex-col items-end justify-between shrink-0">
                  <button
                    type="button"
                    onClick={() => updateCollection(col.id, { isActive: !col.isActive })}
                    className={`px-2 py-0.5 rounded border ${col.isActive ? 'border-[#15803D] text-[#15803D]' : 'border-[#DC2626] text-[#DC2626]'}`}
                  >
                    {col.isActive ? 'Active' : 'Hidden'}
                  </button>
                  <button type="button" onClick={() => deleteCollection(col.id)} className="text-[#DC2626] hover:underline">
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}

export function AdminInventoryPage() {
  const { db, adjustStock } = useStore();
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  const [search, setSearch] = useState('');
  const [deltaMap, setDeltaMap] = useState<Record<string, number>>({});
  const [reasonMap, setReasonMap] = useState<Record<string, string>>({});

  const rows = db.products.flatMap((p) =>
    p.variants.map((v) => ({ product: p, variant: v }))
  ).filter(({ product, variant }) => {
    if (filter === 'low' && (variant.stock <= 0 || variant.stock > variant.lowStockThreshold)) return false;
    if (filter === 'out' && variant.stock > 0) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return product.code.toLowerCase().includes(q) || product.name.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <DashboardLayout role="admin" title="Inventory Management" breadcrumb="Admin / Inventory" links={ADMIN_SIDEBAR_LINKS}>
      <div className="space-y-6 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search SKU or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 bg-white border border-[#E8E4DC] rounded-md w-56"
            />
            {(['all', 'low', 'out'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-2 rounded-md border font-medium capitalize ${
                  filter === f ? 'bg-[#171717] text-white border-[#171717]' : 'bg-white border-[#E8E4DC]'
                }`}
              >
                {f === 'all' ? 'All Variants' : f === 'low' ? 'Low Stock' : 'Out of Stock'}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#FAF8F3] border-b border-[#E8E4DC] text-[#737373]">
                <tr>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Product & Variant</th>
                  <th className="py-3 px-4">Available</th>
                  <th className="py-3 px-4">Threshold</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Adjust (+/-) & Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E4DC]">
                {rows.slice(0, 40).map(({ product, variant }) => {
                  const key = `${product.id}-${variant.id}`;
                  const delta = deltaMap[key] ?? 5;
                  const status =
                    variant.stock <= 0
                      ? 'Out of Stock'
                      : variant.stock <= variant.lowStockThreshold
                      ? 'Low Stock'
                      : 'In Stock';
                  return (
                    <tr key={key}>
                      <td className="py-3 px-4 font-mono-num text-[#A38139]">{product.code}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#171717]">{product.name}</p>
                        <p className="text-[#737373]">{variant.label}</p>
                      </td>
                      <td className="py-3 px-4 font-mono-num font-semibold">{variant.stock}</td>
                      <td className="py-3 px-4 font-mono-num text-[#737373]">{variant.lowStockThreshold}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`font-semibold ${
                            status === 'Out of Stock'
                              ? 'text-[#DC2626]'
                              : status === 'Low Stock'
                              ? 'text-[#D97706]'
                              : 'text-[#15803D]'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={delta}
                            onChange={(e) => setDeltaMap((m) => ({ ...m, [key]: Number(e.target.value) }))}
                            className="w-16 px-2 py-1 border border-[#E8E4DC] rounded"
                          />
                          <input
                            type="text"
                            placeholder="Reason"
                            value={reasonMap[key] || ''}
                            onChange={(e) => setReasonMap((m) => ({ ...m, [key]: e.target.value }))}
                            className="w-28 px-2 py-1 border border-[#E8E4DC] rounded"
                          />
                          <button
                            type="button"
                            onClick={() => adjustStock(product.id, variant.id, delta, reasonMap[key] || 'Admin restock')}
                            className="px-2.5 py-1 rounded bg-[#171717] text-white font-semibold"
                          >
                            Apply
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stock History */}
        <div className="bg-white border border-[#E8E4DC] rounded-lg overflow-hidden">
          <div className="px-5 py-3 bg-[#FAF8F3] border-b border-[#E8E4DC] font-semibold">
            Stock Transaction History
          </div>
          <div className="divide-y divide-[#E8E4DC] max-h-72 overflow-y-auto">
            {db.inventoryTransactions.slice(0, 20).map((tx) => (
              <div key={tx.id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono-num text-[#A38139]">{tx.productCode}</span> ·{' '}
                  <span className="font-semibold">{tx.productName}</span> ({tx.variantLabel})
                  <p className="text-[#737373]">{tx.reason} — by {tx.actorName}</p>
                </div>
                <div className="text-right font-mono-num">
                  <span className={tx.change >= 0 ? 'text-[#15803D]' : 'text-[#DC2626]'}>
                    {tx.change >= 0 ? `+${tx.change}` : tx.change}
                  </span>{' '}
                  ({tx.previousStock} → {tx.newStock})
                  <p className="text-[11px] text-[#737373]">{formatDateTime(tx.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
