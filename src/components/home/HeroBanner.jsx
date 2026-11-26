import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Truck, ShieldCheck, IndianRupee, Sparkles } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function HeroBanner() {
  const { settings } = useStore();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 text-white">
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-fresh-500/15 blur-3xl" />
      <div className="absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-brand-400/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:py-14">
        <div className="space-y-5 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-700 bg-brand-900/80 px-3.5 py-1.5 text-xs font-semibold text-brand-200">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>{settings.tagline || 'Your Daily Needs, Delivered Fast!'}</span>
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Fresh Indian Groceries &amp; Daily Essentials{' '}
            <span className="text-fresh-400">Delivered Home</span>
          </h1>

          <p className="max-w-2xl text-sm leading-relaxed text-brand-100 sm:text-base">
            Shop fresh fruits, vegetables, staples, dairy, spices, snacks, and household supplies at
            transparent INR (₹) prices from your trusted local <strong className="text-white">QUICK SUPERMARKET</strong>.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/search"
              className="inline-flex items-center gap-2 rounded-xl bg-fresh-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-fresh-600"
            >
              Start Shopping <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/categories"
              className="inline-flex items-center gap-2 rounded-xl border border-brand-600 bg-brand-900/70 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-800"
            >
              Browse 18 Categories
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-brand-800 bg-brand-900/50 px-3.5 py-2.5">
              <Truck className="h-5 w-5 shrink-0 text-fresh-400" />
              <div>
                <p className="text-xs font-bold text-white">Local Home Delivery</p>
                <p className="text-[11px] text-brand-200">
                  {settings.estimated_delivery_text || 'Fast doorstep delivery'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-brand-800 bg-brand-900/50 px-3.5 py-2.5">
              <IndianRupee className="h-5 w-5 shrink-0 text-amber-300" />
              <div>
                <p className="text-xs font-bold text-white">COD, UPI &amp; Cards</p>
                <p className="text-[11px] text-brand-200">Pay at door or Razorpay</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-brand-800 bg-brand-900/50 px-3.5 py-2.5">
              <ShieldCheck className="h-5 w-5 shrink-0 text-brand-300" />
              <div>
                <p className="text-xs font-bold text-white">Quality Checked</p>
                <p className="text-[11px] text-brand-200">Fresh local supermarket stock</p>
              </div>
            </div>
          </div>
        </div>

        {/* Highlight Promo Cards */}
        <div className="grid grid-cols-2 gap-3.5 lg:col-span-5">
          <Link
            to="/category/fruits"
            className="group rounded-2xl border border-brand-700/70 bg-gradient-to-br from-fresh-600/30 to-brand-900/80 p-5 transition hover:border-fresh-400"
          >
            <span className="text-3xl">🍎</span>
            <h2 className="mt-3 font-display text-base font-bold text-white">Fresh Fruits</h2>
            <p className="mt-1 text-xs text-brand-200">Seasonal &amp; daily farm picks</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-fresh-300 group-hover:underline">
              Shop now <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
          <Link
            to="/category/vegetables"
            className="group rounded-2xl border border-brand-700/70 bg-gradient-to-br from-brand-700/40 to-brand-900/80 p-5 transition hover:border-fresh-400"
          >
            <span className="text-3xl">🥦</span>
            <h2 className="mt-3 font-display text-base font-bold text-white">Daily Vegetables</h2>
            <p className="mt-1 text-xs text-brand-200">Handpicked fresh greens</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-fresh-300 group-hover:underline">
              Shop now <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
          <Link
            to="/category/rice-and-rice-products"
            className="group rounded-2xl border border-brand-700/70 bg-gradient-to-br from-amber-500/20 to-brand-900/80 p-5 transition hover:border-amber-300"
          >
            <span className="text-3xl">🍚</span>
            <h2 className="mt-3 font-display text-base font-bold text-white">Staples &amp; Dal</h2>
            <p className="mt-1 text-xs text-brand-200">500g, 1kg, 2kg &amp; 5kg packs</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-amber-300 group-hover:underline">
              Explore <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
          <Link
            to="/search?discounted=true"
            className="group rounded-2xl border border-brand-700/70 bg-gradient-to-br from-emerald-500/25 to-brand-900/80 p-5 transition hover:border-fresh-400"
          >
            <span className="text-3xl">🏷️</span>
            <h2 className="mt-3 font-display text-base font-bold text-white">Today&apos;s Deals</h2>
            <p className="mt-1 text-xs text-brand-200">Save more on family packs</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-fresh-300 group-hover:underline">
              View deals <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
