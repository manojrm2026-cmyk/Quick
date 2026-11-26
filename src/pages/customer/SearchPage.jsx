import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { filterAndSortProducts } from '../../services/productService';
import { ProductCard } from '../../components/product/ProductCard';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, products, loading } = useStore();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [categorySlug, setCategorySlug] = useState(searchParams.get('category') || '');
  const [brand, setBrand] = useState(searchParams.get('brand') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [inStockOnly, setInStockOnly] = useState(searchParams.get('inStock') === 'true');
  const [discountedOnly, setDiscountedOnly] = useState(searchParams.get('discounted') === 'true');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'featured');

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setCategorySlug(searchParams.get('category') || '');
    setBrand(searchParams.get('brand') || '');
    setDiscountedOnly(searchParams.get('discounted') === 'true');
    setSortBy(searchParams.get('sort') || 'featured');
  }, [searchParams]);

  const allBrands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand?.trim()).filter(Boolean))).sort(),
    [products]
  );

  const results = useMemo(
    () =>
      filterAndSortProducts(products, {
        search: query,
        categorySlug,
        brand,
        minPrice,
        maxPrice,
        inStockOnly,
        discountedOnly,
        sortBy,
      }),
    [products, query, categorySlug, brand, minPrice, maxPrice, inStockOnly, discountedOnly, sortBy]
  );

  const resetFilters = () => {
    setQuery('');
    setCategorySlug('');
    setBrand('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setDiscountedOnly(false);
    setSortBy('featured');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-brand-950">
            {query ? `Search results for "${query}"` : 'Browse All Groceries'}
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            Showing {results.length} matching product{results.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by product, brand, category..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm focus:border-brand-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3 lg:self-start">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 font-display text-sm font-extrabold text-brand-950">
              <SlidersHorizontal className="h-4 w-4 text-brand-700" /> Filters
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>

          <div className="mt-4 space-y-4 text-sm">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                Category
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold focus:border-brand-600 focus:outline-none"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id || c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                Brand
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold focus:border-brand-600 focus:outline-none"
              >
                <option value="">All Brands</option>
                {allBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                Price Range (₹)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  placeholder="Min ₹"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Max ₹"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-brand-700"
                />
                Available In Stock Only
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={discountedOnly}
                  onChange={(e) => setDiscountedOnly(e.target.checked)}
                  className="rounded text-brand-700"
                />
                Discounted Offers Only
              </label>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-slate-500">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold focus:border-brand-600 focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price_asc">Lowest Price</option>
                <option value="price_desc">Highest Price</option>
                <option value="popularity">Popularity</option>
                <option value="discount">Biggest Discount</option>
                <option value="newest">Newly Added</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 md:grid-cols-3">
              {results.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="text-base font-bold text-slate-800">No matching products found</p>
              <p className="mt-1 text-sm text-slate-500">
                Try clearing your filters or search for another product name, brand, or category.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-brand-700 px-5 py-2 text-xs font-bold text-white hover:bg-brand-800"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
