import React, { useEffect, useState } from 'react';
import { Plus, Trash2, MapPin } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import {
  deleteServiceablePincode,
  updateStoreSettings,
  upsertServiceablePincode,
} from '../../services/adminService';
import { isValidPincode } from '../../utils/validation';

export function AdminDeliveryPage() {
  const { settings, serviceablePincodes, refreshStore } = useStore();
  const { showToast } = useToast();

  const [deliveryForm, setDeliveryForm] = useState({
    delivery_charge: 0,
    free_delivery_above: 0,
    min_order_amount: 0,
    estimated_delivery_text: '',
    delivery_timings: '',
    is_store_open: true,
  });

  const [pinForm, setPinForm] = useState({
    pincode: '',
    area_name: '',
    city: '',
    state: '',
    delivery_charge_override: '',
    estimated_time: '',
    is_active: true,
  });

  const [savingSettings, setSavingSettings] = useState(false);
  const [savingPin, setSavingPin] = useState(false);

  useEffect(() => {
    if (settings) {
      setDeliveryForm({
        delivery_charge: settings.delivery_charge ?? 0,
        free_delivery_above: settings.free_delivery_above ?? 0,
        min_order_amount: settings.min_order_amount ?? 0,
        estimated_delivery_text: settings.estimated_delivery_text || '',
        delivery_timings: settings.delivery_timings || '',
        is_store_open: settings.is_store_open !== false,
      });
    }
  }, [settings]);

  const handleSaveDeliverySettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await updateStoreSettings({
        delivery_charge: Number(deliveryForm.delivery_charge) || 0,
        free_delivery_above: Number(deliveryForm.free_delivery_above) || 0,
        min_order_amount: Number(deliveryForm.min_order_amount) || 0,
        estimated_delivery_text: deliveryForm.estimated_delivery_text.trim(),
        delivery_timings: deliveryForm.delivery_timings.trim(),
        is_store_open: Boolean(deliveryForm.is_store_open),
      });
      showToast('Delivery settings updated!', 'success');
      await refreshStore();
    } catch (err) {
      showToast(err.message || 'Could not update delivery settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddPincode = async (e) => {
    e.preventDefault();
    if (!isValidPincode(pinForm.pincode)) {
      return showToast('Enter a valid 6-digit Indian pincode.', 'error');
    }
    setSavingPin(true);
    try {
      await upsertServiceablePincode(pinForm);
      showToast(`Pincode ${pinForm.pincode} saved!`, 'success');
      setPinForm({
        pincode: '',
        area_name: '',
        city: '',
        state: '',
        delivery_charge_override: '',
        estimated_time: '',
        is_active: true,
      });
      await refreshStore();
    } catch (err) {
      showToast(err.message || 'Could not save pincode.', 'error');
    } finally {
      setSavingPin(false);
    }
  };

  const handleTogglePin = async (pin) => {
    try {
      await upsertServiceablePincode({ ...pin, is_active: !pin.is_active });
      showToast(`Pincode ${pin.pincode} ${pin.is_active ? 'disabled' : 'enabled'}.`, 'info');
      await refreshStore();
    } catch (err) {
      showToast(err.message || 'Failed to update pincode.', 'error');
    }
  };

  const handleDeletePin = async (id) => {
    if (!window.confirm('Remove this serviceable pincode?')) return;
    try {
      await deleteServiceablePincode(id);
      showToast('Pincode removed.', 'info');
      await refreshStore();
    } catch (err) {
      showToast(err.message || 'Could not delete pincode.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand-950">
          Delivery Charges, Timings &amp; Serviceable Pincodes
        </h1>
        <p className="text-sm text-slate-500">
          Configure local Indian home delivery areas, minimum order value, and delivery fees
        </p>
      </div>

      {/* Global Delivery Settings */}
      <form
        onSubmit={handleSaveDeliverySettings}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
      >
        <h2 className="font-display text-lg font-bold text-brand-950">
          Global Delivery Configuration
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Standard Delivery Charge (₹)
            </label>
            <input
              type="number"
              min="0"
              value={deliveryForm.delivery_charge}
              onChange={(e) =>
                setDeliveryForm({ ...deliveryForm, delivery_charge: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Free Delivery Above (₹, 0 = disabled)
            </label>
            <input
              type="number"
              min="0"
              value={deliveryForm.free_delivery_above}
              onChange={(e) =>
                setDeliveryForm({ ...deliveryForm, free_delivery_above: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Minimum Order Amount (₹, 0 = none)
            </label>
            <input
              type="number"
              min="0"
              value={deliveryForm.min_order_amount}
              onChange={(e) =>
                setDeliveryForm({ ...deliveryForm, min_order_amount: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Estimated Delivery Time Text
            </label>
            <input
              type="text"
              value={deliveryForm.estimated_delivery_text}
              onChange={(e) =>
                setDeliveryForm({ ...deliveryForm, estimated_delivery_text: e.target.value })
              }
              placeholder="e.g., 60–90 mins local delivery"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Daily Delivery Timings
            </label>
            <input
              type="text"
              value={deliveryForm.delivery_timings}
              onChange={(e) =>
                setDeliveryForm({ ...deliveryForm, delivery_timings: e.target.value })
              }
              placeholder="e.g., 7:00 AM to 10:00 PM (All Days)"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={deliveryForm.is_store_open}
              onChange={(e) =>
                setDeliveryForm({ ...deliveryForm, is_store_open: e.target.checked })
              }
            />
            Accepting New Online Orders (Store Open)
          </label>
          <button
            type="submit"
            disabled={savingSettings}
            className="rounded-xl bg-brand-700 px-6 py-2.5 text-xs font-bold text-white hover:bg-brand-800"
          >
            {savingSettings ? 'Saving...' : 'Save Delivery Settings'}
          </button>
        </div>
      </form>

      {/* Add Serviceable Pincode */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-950">
          <MapPin className="h-5 w-5 text-brand-700" /> Serviceable Local Pincodes (
          {serviceablePincodes.length})
        </h2>

        <form onSubmit={handleAddPincode} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-6">
          <input
            type="text"
            required
            maxLength={6}
            placeholder="Pincode *"
            value={pinForm.pincode}
            onChange={(e) => setPinForm({ ...pinForm, pincode: e.target.value.replace(/\D/g, '') })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Area / Locality *"
            value={pinForm.area_name}
            onChange={(e) => setPinForm({ ...pinForm, area_name: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-2"
          />
          <input
            type="text"
            placeholder="City"
            value={pinForm.city}
            onChange={(e) => setPinForm({ ...pinForm, city: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min="0"
            placeholder="Fee Override ₹"
            value={pinForm.delivery_charge_override}
            onChange={(e) => setPinForm({ ...pinForm, delivery_charge_override: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={savingPin}
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-fresh-600 px-4 py-2 text-xs font-bold text-white hover:bg-fresh-700"
          >
            <Plus className="h-4 w-4" /> {savingPin ? '...' : 'Add Area'}
          </button>
        </form>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="py-2">Pincode</th>
                <th className="py-2">Area</th>
                <th className="py-2">City</th>
                <th className="py-2">Fee Override</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {serviceablePincodes.map((pin) => (
                <tr key={pin.id}>
                  <td className="py-2.5 font-extrabold text-brand-950">{pin.pincode}</td>
                  <td className="py-2.5">{pin.area_name}</td>
                  <td className="py-2.5 text-slate-600">{pin.city || '—'}</td>
                  <td className="py-2.5">
                    {pin.delivery_charge_override !== null ? `₹${pin.delivery_charge_override}` : 'Default'}
                  </td>
                  <td className="py-2.5">
                    <button
                      type="button"
                      onClick={() => handleTogglePin(pin)}
                      className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                        pin.is_active ? 'bg-fresh-100 text-fresh-700' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {pin.is_active ? 'Enabled' : 'Disabled'}
                    </button>
                  </td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeletePin(pin.id)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
