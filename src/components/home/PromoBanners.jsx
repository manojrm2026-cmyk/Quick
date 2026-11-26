import React from 'react';
import { Link } from 'react-router-dom';
import { Percent, Clock, ShoppingBag } from 'lucide-react';

export function PromoBanners() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to="/search?discounted=true"
          className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-brand-800 to-fresh-600 p-5 text-white shadow-card transition hover:shadow-card-hover"
        >
          <div>
            <span className="inline-flex items-center gap-1 rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-bold">
              <Percent className="h-3 w-3" /> Super Savings
            </span>
            <h3 className="mt-2 font-display text-lg font-extrabold">Discount Offers</h3>
            <p className="text-xs text-brand-100">Special INR savings on monthly rations</p>
          </div>
          <span className="text-4xl">🛒</span>
        </Link>

        <Link
          to="/category/milk-and-dairy-products"
          className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-900 to-brand-700 p-5 text-white shadow-card transition hover:shadow-card-hover"
        >
          <div>
            <span className="inline-flex items-center gap-1 rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-bold">
              <Clock className="h-3 w-3" /> Morning Fresh
            </span>
            <h3 className="mt-2 font-display text-lg font-extrabold">Milk, Curd &amp; Breakfast</h3>
            <p className="text-xs text-brand-100">Fresh dairy, oats, tea &amp; coffee</p>
          </div>
          <span className="text-4xl">🥛</span>
        </Link>

        <Link
          to="/category/cleaning-products"
          className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-brand-950 to-brand-800 p-5 text-white shadow-card transition hover:shadow-card-hover"
        >
          <div>
            <span className="inline-flex items-center gap-1 rounded-md bg-white/20 px-2 py-0.5 text-[11px] font-bold">
              <ShoppingBag className="h-3 w-3" /> Home Care
            </span>
            <h3 className="mt-2 font-display text-lg font-extrabold">Cleaning &amp; Household</h3>
            <p className="text-xs text-brand-100">Detergents, cleaners &amp; daily utility</p>
          </div>
          <span className="text-4xl">🧹</span>
        </Link>
      </div>
    </section>
  );
}
