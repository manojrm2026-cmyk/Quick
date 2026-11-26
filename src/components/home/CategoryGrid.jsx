import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function CategoryGrid({ limit }) {
  const { categories } = useStore();
  const active = categories.filter((c) => c.is_active !== false);
  const items = limit ? active.slice(0, limit) : active;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-extrabold text-brand-950 sm:text-2xl">
            Shop by Grocery Category
          </h2>
          <p className="text-xs text-slate-500 sm:text-sm">
            Explore all {active.length} supermarket aisles — from fresh farm produce to home care
          </p>
        </div>
        {limit && active.length > limit && (
          <Link
            to="/categories"
            className="inline-flex items-center gap-1 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-100"
          >
            All Categories <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {items.map((cat) => (
          <Link
            key={cat.id || cat.slug}
            to={`/category/${cat.slug}`}
            className="group flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-brand-400 hover:bg-brand-50/40 hover:shadow-card-hover"
          >
            {cat.image_url ? (
              <img
                src={cat.image_url}
                alt={cat.name}
                className="h-14 w-14 rounded-2xl object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-50 to-fresh-100 text-3xl transition-transform group-hover:scale-110">
                {cat.icon || '🛒'}
              </div>
            )}
            <h3 className="mt-3 line-clamp-2 text-xs font-bold text-slate-800 group-hover:text-brand-800 sm:text-sm">
              {cat.name}
            </h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
