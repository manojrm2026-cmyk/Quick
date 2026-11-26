import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Upload, X, Package } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { deleteProduct, saveProductWithVariants } from '../../services/adminService';
import { uploadProductImage } from '../../services/productService';
import { VARIANT_SIZE_PRESETS } from '../../config/constants';
import { calculateDiscount, formatINR } from '../../utils/currency';

const createEmptyVariant = (label = '1 kilogram') => ({
  id: `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  label,
  original_price: '',
  discounted_price: '',
  stock: 10,
  sku: '',
  is_default: false,
  is_available: true,
});

const EMPTY_FORM = {
  id: null,
  name: '',
  brand: '',
  category_id: '',
  description: '',
  image_url: '',
  is_available: true,
  is_featured: false,
  is_todays_deal: false,
  is_best_seller: false,
  is_recommended: false,
};

export function AdminProductsPage() {
  const { products, categories, refreshStore } = useStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [variants, setVariants] = useState([createEmptyVariant('500 grams')]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id && !String(categories[0].id).startsWith('cat-') ? categories[0].id : '',
    });
    setVariants([{ ...createEmptyVariant('500 grams'), is_default: true }]);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setForm({
      id: product.id,
      name: product.name,
      brand: product.brand || '',
      category_id: product.category_id || '',
      description: product.description || '',
      image_url: product.image_url || '',
      is_available: product.is_available,
      is_featured: product.is_featured,
      is_todays_deal: product.is_todays_deal,
      is_best_seller: product.is_best_seller,
      is_recommended: product.is_recommended,
    });
    setVariants(
      product.variants?.length ? product.variants : [{ ...createEmptyVariant('1 kilogram'), is_default: true }]
    );
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const publicUrl = await uploadProductImage(file, 'products');
      setForm((f) => ({ ...f, image_url: publicUrl }));
      showToast('Image uploaded to Supabase Storage!', 'success');
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return showToast('Product name is required.', 'error');
    if (variants.length === 0) return showToast('Add at least one pack size variant.', 'error');

    for (const v of variants) {
      if (!v.label.trim() || Number(v.original_price) <= 0) {
        return showToast('Each variant needs a weight/size label and original price > 0.', 'error');
      }
    }

    setSaving(true);
    try {
      await saveProductWithVariants(form, variants);
      showToast('Product saved successfully!', 'success');
      setModalOpen(false);
      await refreshStore();
    } catch (err) {
      showToast(err.message || 'Could not save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      await deleteProduct(id);
      showToast('Product deleted.', 'info');
      await refreshStore();
    } catch (err) {
      showToast(err.message || 'Could not delete product.', 'error');
    }
  };

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return `${p.name} ${p.brand} ${p.category?.name || ''}`.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-brand-950">
            Product Management ({products.length})
          </h1>
          <p className="text-sm text-slate-500">
            Add products, pack variants (500g, 1kg, 2kg, 5kg), discounts, stock, and upload photos
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-fresh-600 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-fresh-700"
        >
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Filter products by name, brand, or category..."
        className="w-full max-w-md rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
      />

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 font-bold text-slate-700">No products in database yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Click &ldquo;Add Product&rdquo; to list your real Indian grocery products and INR prices.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Variants &amp; INR Price</th>
                <th className="px-4 py-3">Total Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.image_url ? (
                        <img
                          src={p.image_url}
                          alt={p.name}
                          className="h-11 w-11 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-lg">
                          {p.category?.icon || '🛒'}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-slate-900">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.brand || 'No brand'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">
                    {p.category?.name || 'Uncategorized'}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {p.variants.map((v) => (
                      <div key={v.id}>
                        <span className="font-semibold">{v.label}:</span>{' '}
                        {formatINR(v.discounted_price || v.original_price)}{' '}
                        {v.discount_percent > 0 && (
                          <span className="text-fresh-700">({v.discount_percent}% off)</span>
                        )}
                      </div>
                    ))}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-800">{p.totalStock}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                        p.is_available ? 'bg-fresh-100 text-fresh-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {p.is_available ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="rounded-lg border border-slate-200 p-1.5 text-brand-700 hover:bg-brand-50"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id, p.name)}
                        className="rounded-lg border border-slate-200 p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="font-display text-lg font-extrabold text-brand-950">
                {form.id ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-5 text-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., India Gate Basmati Rice"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Brand</label>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="e.g., India Gate, Amul, Tata"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Category *</label>
                  <select
                    required
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Product Image (Upload or URL)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={form.image_url}
                      onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-brand-50 px-3 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100">
                      <Upload className="h-3.5 w-3.5" />
                      {uploading ? '...' : 'Upload'}
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>

              <div className="flex flex-wrap gap-4 rounded-xl bg-slate-50 p-3 text-xs font-semibold text-slate-700">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.is_available}
                    onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
                  />
                  Available for Sale
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.is_todays_deal}
                    onChange={(e) => setForm({ ...form, is_todays_deal: e.target.checked })}
                  />
                  Today&apos;s Deal
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.is_best_seller}
                    onChange={(e) => setForm({ ...form, is_best_seller: e.target.checked })}
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.is_recommended}
                    onChange={(e) => setForm({ ...form, is_recommended: e.target.checked })}
                  />
                  Recommended
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  />
                  Featured
                </label>
              </div>

              {/* Variants Section */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-brand-950">
                    Pack Variants (Weight / Size, INR Prices &amp; Stock)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setVariants([...variants, createEmptyVariant('1 kilogram')])}
                    className="inline-flex items-center gap-1 rounded-lg bg-brand-700 px-3 py-1 text-xs font-bold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Variant
                  </button>
                </div>

                <div className="space-y-3">
                  {variants.map((v, idx) => {
                    const calc = calculateDiscount(v.original_price, v.discounted_price);
                    return (
                      <div
                        key={v.id || idx}
                        className="grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-200 p-3 sm:grid-cols-6"
                      >
                        <div className="col-span-2 sm:col-span-2">
                          <label className="mb-1 block text-[10px] font-bold text-slate-500">
                            Weight / Pack
                          </label>
                          <input
                            list="variant-presets"
                            required
                            value={v.label}
                            onChange={(e) => {
                              const next = [...variants];
                              next[idx] = { ...v, label: e.target.value };
                              setVariants(next);
                            }}
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-bold text-slate-500">
                            Original ₹ *
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="0.01"
                            required
                            value={v.original_price}
                            onChange={(e) => {
                              const next = [...variants];
                              next[idx] = { ...v, original_price: e.target.value };
                              setVariants(next);
                            }}
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-bold text-slate-500">
                            Offer ₹ ({calc.discountPercent}% off)
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            value={v.discounted_price}
                            onChange={(e) => {
                              const next = [...variants];
                              next[idx] = { ...v, discounted_price: e.target.value };
                              setVariants(next);
                            }}
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-[10px] font-bold text-slate-500">
                            Stock *
                          </label>
                          <input
                            type="number"
                            min="0"
                            required
                            value={v.stock}
                            onChange={(e) => {
                              const next = [...variants];
                              next[idx] = { ...v, stock: e.target.value };
                              setVariants(next);
                            }}
                            className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                        </div>
                        <div className="flex items-end justify-end">
                          {variants.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setVariants(variants.filter((_, i) => i !== idx))}
                              className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <datalist id="variant-presets">
                  {VARIANT_SIZE_PRESETS.map((preset) => (
                    <option key={preset} value={preset} />
                  ))}
                </datalist>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-fresh-600 px-6 py-2 text-xs font-bold text-white hover:bg-fresh-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
