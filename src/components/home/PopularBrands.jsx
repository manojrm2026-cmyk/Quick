import React from 'react';
import { Link } from 'react-router-dom';
import { Tag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function PopularBrands() {
  const { products } = useStore();
  const dynamicBrands = Array.from(
    new Set(products.map((p) => p.brand?.trim()).filter(Boolean))
  ).slice(0, 12);

  if (dynamicBrands.length === 0) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-extrabold text-brand-950">
                Popular Brands
              </h2>
              <p className="text-xs text-slate-500 sm:text-sm">
                Brands from your live supermarket catalog automatically appear here as products are added.
              </p>
            </div>
            <Link
              to="/search"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3.5 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100"
            >
              <Tag className="h-3.5 w-3.5" /> Browse Catalog
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <h2 className="font-display text-xl font-extrabold text-brand-950 sm:text-2xl">
        Shop by Popular Brands
      </h2>
      <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
        Trusted household brands stocked in QUICK SUPERMARKET
      </p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {dynamicBrands.map((brand) => (
          <Link
            key={brand}
            to={`/search?brand=${encodeURIComponent(brand)}`}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-brand-900 shadow-sm transition hover:border-brand-500 hover:bg-brand-50"
          >
            {brand}
          </Link>
        ))}
      </div>
    </section>
  );
}
