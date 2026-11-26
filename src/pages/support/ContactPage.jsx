import React from 'react';
import { MapPin, Phone, Mail, Clock, MessageSquare } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function ContactPage() {
  const { settings } = useStore();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl bg-gradient-to-r from-brand-950 to-brand-800 p-8 text-white">
        <h1 className="font-display text-3xl font-extrabold">Contact QUICK SUPERMARKET</h1>
        <p className="mt-2 text-sm text-brand-200">
          Need help with an order, delivery area, or product availability? Reach our local support
          team directly.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-brand-950">Store Contact Details</h2>
          <p className="text-xs text-slate-500">
            These details are managed live from the Admin Dashboard → Store Settings.
          </p>

          <div className="space-y-4 pt-2 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
              <div>
                <p className="font-bold text-slate-900">Supermarket Address</p>
                <p className="text-slate-600">
                  {settings.shop_address || 'Not configured yet (Set in Admin → Store Settings)'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
              <div>
                <p className="font-bold text-slate-900">Customer Care Phone</p>
                <p className="text-slate-600">
                  {settings.support_phone || 'Not configured yet (Set in Admin → Store Settings)'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
              <div>
                <p className="font-bold text-slate-900">Support Email</p>
                <p className="text-slate-600">
                  {settings.support_email || 'Not configured yet (Set in Admin → Store Settings)'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" />
              <div>
                <p className="font-bold text-slate-900">Support &amp; Delivery Hours</p>
                <p className="text-slate-600">
                  {settings.support_hours ||
                    settings.delivery_timings ||
                    'Not configured yet (Set in Admin → Store Settings)'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-950">
            <MessageSquare className="h-5 w-5 text-brand-700" /> Order &amp; Return Support
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            For the fastest resolution regarding an active grocery delivery:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-700">
            <li>Keep your unique Order ID (e.g., QS-YYYYMMDD-XXXXXX) ready.</li>
            <li>Check live order progress anytime under Account → My Orders.</li>
            <li>Eligible orders can be cancelled before preparation starts.</li>
            <li>
              For damaged or missing items, contact us using the phone or email shown on this page.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
