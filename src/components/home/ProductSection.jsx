import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, PlusCircle } from 'lucide-react';
import { ProductCard } from '../product/ProductCard';

export function ProductSection({
  title,
  subtitle,
  products,
  viewAllTo = '/search',
  emptyMessage = 'Products added by the store administrator will appear here.',
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-extrabold text-brand-950 sm:text-2xl">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{subtitle}</p>}
        </div>
        <Link
          to={viewAllTo}
          className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-brand-800 shadow-sm ring-1 ring-slate-200 transition hover:bg-brand-50"
        >
          View All <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-600">{emptyMessage}</p>
          <Link
            to="/admin/products"
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800"
          >
            <PlusCircle className="h-4 w-4" /> Manage Products in Admin
          </Link>
        </div>
      )}
    </section>
  );
}
