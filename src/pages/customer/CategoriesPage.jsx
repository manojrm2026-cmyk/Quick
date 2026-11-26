import React from 'react';
import { CategoryGrid } from '../../components/home/CategoryGrid';

export function CategoriesPage() {
  return (
    <div className="py-4">
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
        <div className="rounded-2xl bg-gradient-to-r from-brand-900 to-brand-700 p-6 text-white">
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
            All Grocery Categories
          </h1>
          <p className="mt-1 text-sm text-brand-100">
            Browse every aisle in QUICK SUPERMARKET — fresh produce, grains, dairy, snacks, and
            home essentials.
          </p>
        </div>
      </div>
      <CategoryGrid />
    </div>
  );
}
