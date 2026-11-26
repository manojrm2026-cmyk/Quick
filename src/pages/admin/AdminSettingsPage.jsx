import React, { useEffect, useState } from 'react';
import { Upload, Store } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { updateStoreSettings } from '../../services/adminService';
import { uploadProductImage } from '../../services/productService';

export function AdminSettingsPage() {
  const { settings, refreshStore } = useStore();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    shop_name: 'QUICK SUPERMARKET',
    tagline: 'Your Daily Needs, Delivered Fast!',
    shop_address: '',
    support_phone: '',
    support_email: '',
    support_hours: '',
    gst_number: '',
    custom_logo_url: '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm({
        shop_name: settings.shop_name || 'QUICK SUPERMARKET',
        tagline: settings.tagline || 'Your Daily Needs, Delivered Fast!',
        shop_address: settings.shop_address || '',
        support_phone: settings.support_phone || '',
        support_email: settings.support_email || '',
        support_hours: settings.support_hours || '',
        gst_number: settings.gst_number || '',
        custom_logo_url: settings.custom_logo_url || '',
      });
    }
  }, [settings]);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadProductImage(file, 'store');
      setForm((f) => ({ ...f, custom_logo_url: url }));
      showToast('Custom logo uploaded!', 'success');
    } catch (err) {
      showToast(err.message || 'Logo upload failed.', 'error');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateStoreSettings(form);
      showToast('Store business details saved!', 'success');
      await refreshStore();
    } catch (err) {
      showToast(err.message || 'Could not save store settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-brand-950">
          <Store className="h-6 w-6 text-brand-700" /> Store Contact &amp; Business Settings
        </h1>
        <p className="text-sm text-slate-500">
          Configure your real Indian supermarket address, customer care phone, email, GSTIN, and
          optional custom logo. Changes appear across Footer, Contact Us, and Header immediately.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card text-sm"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Website Brand Name</label>
            <input
              type="text"
              required
              value={form.shop_name}
              onChange={(e) => setForm({ ...form, shop_name: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            Real Supermarket Shop Address
          </label>
          <textarea
            rows={2}
            value={form.shop_address}
            onChange={(e) => setForm({ ...form, shop_address: e.target.value })}
            placeholder="Enter your actual shop number, street, city, state, pincode"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Customer Support Phone
            </label>
            <input
              type="text"
              value={form.support_phone}
              onChange={(e) => setForm({ ...form, support_phone: e.target.value })}
              placeholder="Your real store phone / WhatsApp number"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Customer Support Email
            </label>
            <input
              type="email"
              value={form.support_email}
              onChange={(e) => setForm({ ...form, support_email: e.target.value })}
              placeholder="support@yourdomain.in"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">Support Hours</label>
            <input
              type="text"
              value={form.support_hours}
              onChange={(e) => setForm({ ...form, support_hours: e.target.value })}
              placeholder="e.g., 8:00 AM – 9:00 PM Daily"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              GSTIN (Optional)
            </label>
            <input
              type="text"
              value={form.gst_number}
              onChange={(e) => setForm({ ...form, gst_number: e.target.value.toUpperCase() })}
              placeholder="15-character GSTIN if applicable"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            Custom Logo URL (Leave empty to use built-in QUICK SUPERMARKET vector logo)
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={form.custom_logo_url}
              onChange={(e) => setForm({ ...form, custom_logo_url: e.target.value })}
              placeholder="https://..."
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-50 px-4 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100">
              <Upload className="h-4 w-4" />
              {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-fresh-600 px-6 py-3 text-sm font-bold text-white shadow hover:bg-fresh-700 disabled:opacity-60"
        >
          {saving ? 'Saving Settings...' : 'Save Business Settings'}
        </button>
      </form>
    </div>
  );
}
