import React, { useState } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { deleteCategory, saveCategory } from '../../services/adminService';
import { slugify } from '../../utils/validation';

const EMPTY_CAT = {
  id: null,
  name: '',
  slug: '',
  icon: '🛒',
  description: '',
  sort_order: 19,
  is_active: true,
};

export function AdminCategoriesPage() {
  const { categories, refreshStore } = useStore();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_CAT);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveCategory({ ...form, slug: form.slug || slugify(form.name) });
      showToast('Category saved!', 'success');
      setModalOpen(false);
      await refreshStore();
    } catch (err) {
      showToast(err.message || 'Could not save category.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await deleteCategory(cat.id);
      showToast('Category deleted.', 'info');
      await refreshStore();
    } catch (err) {
      showToast(err.message || 'Could not delete category.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-brand-950">
            Grocery Categories ({categories.length})
          </h1>
          <p className="text-sm text-slate-500">
            Add, edit, reorder, or remove supermarket categories
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({ ...EMPTY_CAT, sort_order: categories.length + 1 });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-fresh-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-fresh-700"
        >
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id || cat.slug}
            className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-2xl">
                {cat.icon || '🛒'}
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-brand-950">{cat.name}</h2>
                <p className="text-xs text-slate-500">{cat.description}</p>
                <p className="mt-1 text-[11px] font-semibold text-slate-400">
                  Order #{cat.sort_order} • {cat.is_active !== false ? 'Active' : 'Hidden'}
                </p>
              </div>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => {
                  setForm(cat);
                  setModalOpen(true);
                }}
                className="rounded-lg p-1.5 text-brand-700 hover:bg-brand-50"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat)}
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-brand-950">
                {form.id ? 'Edit Category' : 'Add Category'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3 text-sm">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Emoji / Icon</label>
                  <input
                    type="text"
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">Sort Order</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2"
                  />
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
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={form.is_active !== false}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                />
                Category visible to customers
              </label>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-brand-700 px-5 py-2 text-xs font-bold text-white"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
