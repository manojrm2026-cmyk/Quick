import React, { useState } from 'react';
import { MapPin, Truck, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/currency';

export function DeliveryInfoPage() {
  const { settings, serviceablePincodes, checkPincodeServiceability } = useStore();
  const [pin, setPin] = useState('');
  const [result, setResult] = useState(null);

  const activePins = serviceablePincodes.filter((p) => p.is_active);

  const handleCheck = (e) => {
    e.preventDefault();
    setResult(checkPincodeServiceability(pin));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl bg-gradient-to-r from-brand-950 to-brand-800 p-8 text-white">
        <h1 className="font-display text-3xl font-extrabold">
          Home Delivery Information &amp; Serviceable Pincodes
        </h1>
        <p className="mt-2 text-sm text-brand-200">
          QUICK SUPERMARKET offers local doorstep delivery across India in INR (₹).
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <Truck className="h-6 w-6 text-brand-700" />
          <p className="mt-2 text-xs font-bold uppercase text-slate-500">Standard Delivery Fee</p>
          <p className="mt-1 font-display text-xl font-extrabold text-brand-950">
            {Number(settings.delivery_charge) > 0 ? formatINR(settings.delivery_charge) : '₹0 (Free)'}
          </p>
          {Number(settings.free_delivery_above) > 0 && (
            <p className="mt-1 text-xs text-fresh-700">
              Free delivery on orders above {formatINR(settings.free_delivery_above)}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <MapPin className="h-6 w-6 text-brand-700" />
          <p className="mt-2 text-xs font-bold uppercase text-slate-500">Minimum Order Value</p>
          <p className="mt-1 font-display text-xl font-extrabold text-brand-950">
            {Number(settings.min_order_amount) > 0
              ? formatINR(settings.min_order_amount)
              : 'No Minimum'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <Truck className="h-6 w-6 text-fresh-600" />
          <p className="mt-2 text-xs font-bold uppercase text-slate-500">Delivery Timings</p>
          <p className="mt-1 text-sm font-bold text-brand-950">
            {settings.delivery_timings || settings.estimated_delivery_text || 'Configured in Admin'}
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-brand-950">Check Your Pincode</h2>
        <form onSubmit={handleCheck} className="mt-3 flex max-w-md gap-2">
          <input
            type="text"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            placeholder="Enter 6-digit pincode"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-brand-700 px-5 py-2 text-xs font-bold text-white hover:bg-brand-800"
          >
            Verify
          </button>
        </form>
        {result && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-xl p-3 text-xs font-semibold ${
              result.serviceable ? 'bg-fresh-50 text-fresh-700' : 'bg-amber-50 text-amber-800'
            }`}
          >
            {result.serviceable ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            <span>{result.message}</span>
          </div>
        )}

        <h3 className="mt-6 font-display text-base font-bold text-brand-950">
          Currently Active Delivery Areas ({activePins.length})
        </h3>
        {activePins.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            No serviceable pincodes configured yet. Store Admin can add local pincodes under Admin
            → Delivery Areas.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {activePins.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <p className="font-extrabold text-brand-900">
                  {p.pincode} — {p.area_name}
                </p>
                {(p.city || p.state) && (
                  <p className="text-slate-600">
                    {p.city}
                    {p.city && p.state ? ', ' : ''}
                    {p.state}
                  </p>
                )}
                {p.estimated_time && <p className="mt-1 text-fresh-700">{p.estimated_time}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
