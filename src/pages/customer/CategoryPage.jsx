import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { filterAndSortProducts } from '../../services/productService';
import { ProductCard } from '../../components/product/ProductCard';

export function CategoryPage() {
  const { slug } = useParams();
  const { categories, products, loading } = useStore();

  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [discountedOnly, setDiscountedOnly] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState('');

  const category = categories.find((c) => c.slug === slug);

  const categoryBrands = useMemo(() => {
    const list = products.filter((p) => p.category?.slug === slug && p.brand);
    return Array.from(new Set(list.map((p) => p.brand)));
  }, [products, slug]);

  const filtered = useMemo(
    () =>
      filterAndSortProducts(products, {
        categorySlug: slug,
        brand: selectedBrand,
        inStockOnly,
        discountedOnly,
        sortBy,
      }),
    [products, slug, selectedBrand, inStockOnly, discountedOnly, sortBy]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <Link
        to="/categories"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> All Categories
      </Link>

      <div className="mt-3 flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-brand-950 to-brand-800 p-6 text-white sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-4xl">
            {category?.icon || '🛒'}
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
              {category?.name || 'Category'}
            </h1>
            <p className="mt-1 text-sm text-brand-200">
              {category?.description || 'Fresh products delivered home'}
            </p>
          </div>
        </div>
        <span className="self-start rounded-xl bg-white/15 px-3.5 py-1.5 text-xs font-bold sm:self-center">
          {filtered.length} Product{filtered.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Filter & Sort Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <SlidersHorizontal className="h-4 w-4 text-brand-700" /> Filters:
          </span>

          {categoryBrands.length > 0 && (
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none"
            >
              <option value="">All Brands</option>
              {categoryBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          )}

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="rounded text-brand-700 focus:ring-brand-600"
            />
            In Stock Only
          </label>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            <input
              type="checkbox"
              checked={discountedOnly}
              onChange={(e) => setDiscountedOnly(e.target.checked)}
              className="rounded text-brand-700 focus:ring-brand-600"
            />
            Discounted Offers
          </label>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Lowest Price</option>
            <option value="price_desc">Highest Price</option>
            <option value="popularity">Popularity</option>
            <option value="discount">Highest Discount</option>
            <option value="newest">Newly Added</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      <div className="mt-6">
        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-bold text-slate-700">
              No products found in {category?.name || 'this category'} yet.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Store administrators can add products to this category from Admin Dashboard → Products.
            </p>
            <Link
              to="/search"
              className="mt-4 inline-block rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800"
            >
              Browse All Products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
