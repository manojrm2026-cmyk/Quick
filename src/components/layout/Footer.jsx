import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ShieldCheck, Truck } from 'lucide-react';
import { Logo } from '../common/Logo';
import { useStore } from '../../context/StoreContext';

export function Footer() {
  const { categories, settings } = useStore();

  return (
    <footer className="border-t border-brand-900 bg-brand-950 pb-20 text-brand-100 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Logo variant="dark" customLogoUrl={settings.custom_logo_url} />
            <p className="text-sm leading-relaxed text-brand-200">
              Your neighborhood Indian online supermarket for fresh produce, daily staples, dairy,
              snacks, and household essentials — delivered straight to your doorstep.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-brand-800 bg-brand-900/70 px-3 py-2 text-xs font-semibold text-brand-200">
              <Truck className="h-4 w-4 text-fresh-400" />
              Home Delivery Only • INR (₹)
            </div>
          </div>

          {/* Popular Categories */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Grocery Categories
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-brand-200">
              {categories.slice(0, 12).map((cat) => (
                <li key={cat.id || cat.slug}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="transition hover:text-white hover:underline"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/categories"
              className="mt-3 inline-block text-xs font-semibold text-fresh-400 hover:underline"
            >
              View all {categories.length} categories →
            </Link>
          </div>

          {/* Customer Support & Policies */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Customer Support & Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-200">
              <li>
                <Link to="/contact" className="hover:text-white hover:underline">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-white hover:underline">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/delivery-info" className="hover:text-white hover:underline">
                  Delivery Information & Pincodes
                </Link>
              </li>
              <li>
                <Link to="/policies/returns" className="hover:text-white hover:underline">
                  Return & Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/privacy" className="hover:text-white hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/terms" className="hover:text-white hover:underline">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Contact Details (Configurable from Admin Dashboard) */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Store Details
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-brand-200">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-fresh-400" />
                <span>
                  {settings.shop_address || 'Store address configurable in Admin → Settings'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-fresh-400" />
                <span>
                  {settings.support_phone || 'Support phone configurable in Admin → Settings'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-fresh-400" />
                <span>
                  {settings.support_email || 'Support email configurable in Admin → Settings'}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-fresh-400" />
                <span>
                  {settings.support_hours || settings.delivery_timings || 'Hours configurable in Admin'}
                </span>
              </li>
            </ul>
            {settings.gst_number && (
              <p className="mt-3 text-xs text-brand-300">GSTIN: {settings.gst_number}</p>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-brand-900 pt-6 text-xs text-brand-300 sm:flex-row">
          <p>
            © {new Date().getFullYear()} QUICK SUPERMARKET. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-brand-900 px-2.5 py-1 text-brand-100">
              <ShieldCheck className="h-3.5 w-3.5 text-fresh-400" /> Razorpay Verified
            </span>
            <span className="rounded-md bg-brand-900 px-2.5 py-1">Cash on Delivery</span>
            <span className="rounded-md bg-brand-900 px-2.5 py-1">UPI</span>
            <span className="rounded-md bg-brand-900 px-2.5 py-1">Debit / Credit Cards</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
