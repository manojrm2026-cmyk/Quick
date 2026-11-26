import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, Headphones, MapPin, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../utils/currency';

export function DeliveryPromise() {
  const { settings, serviceablePincodes } = useStore();
  const activeCount = serviceablePincodes.filter((p) => p.is_active).length;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Local Delivery Info */}
        <div className="rounded-2xl border border-brand-200 bg-gradient-to-br from-brand-50 to-white p-6 shadow-card">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-brand-700 p-2.5 text-white">
              <Truck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-brand-950">
                Local Home Delivery Information
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {settings.estimated_delivery_text || 'Fast local home delivery right to your doorstep.'}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-brand-900">
                <span className="rounded-lg bg-white px-3 py-1.5 ring-1 ring-brand-200">
                  Delivery Fee:{' '}
                  {Number(settings.delivery_charge) > 0
                    ? formatINR(settings.delivery_charge)
                    : 'Free / Configurable in Admin'}
                </span>
                {Number(settings.free_delivery_above) > 0 && (
                  <span className="rounded-lg bg-fresh-100 px-3 py-1.5 text-fresh-700">
                    Free above {formatINR(settings.free_delivery_above)}
                  </span>
                )}
                {Number(settings.min_order_amount) > 0 && (
                  <span className="rounded-lg bg-white px-3 py-1.5 ring-1 ring-brand-200">
                    Min Order: {formatINR(settings.min_order_amount)}
                  </span>
                )}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  to="/delivery-info"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  {activeCount > 0
                    ? `Check ${activeCount} serviceable local pincode(s)`
                    : 'View delivery areas & pincodes'}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Support */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-fresh-600 p-2.5 text-white">
              <Headphones className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h2 className="font-display text-lg font-extrabold text-brand-950">
                Customer Support &amp; Help Desk
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Questions about an order, delivery area, or return? Our local supermarket team is
                here to help.
              </p>
              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <p>
                  <strong>Phone:</strong>{' '}
                  {settings.support_phone || 'Configurable by Admin in Store Settings'}
                </p>
                <p>
                  <strong>Email:</strong>{' '}
                  {settings.support_email || 'Configurable by Admin in Store Settings'}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  to="/contact"
                  className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800"
                >
                  Contact Support
                </Link>
                <Link
                  to="/faq"
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Read FAQs
                </Link>
                <Link
                  to="/policies/returns"
                  className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-brand-800 hover:bg-brand-50"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Return Policy
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
