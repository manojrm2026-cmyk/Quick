import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingCart, Zap, PackageCheck } from 'lucide-react';
import { PriceDisplay } from '../common/PriceDisplay';
import { RatingStars } from '../common/RatingStars';
import { useCart } from '../../context/CartContext';

export function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart, wishlistIds, toggleWishlist } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.defaultVariant?.id || product.variants?.[0]?.id
  );

  const selectedVariant =
    product.variants?.find((v) => v.id === selectedVariantId) || product.defaultVariant;

  const isWishlisted = wishlistIds.includes(product.id);
  const inStock = Boolean(
    product.is_available && selectedVariant && selectedVariant.is_available && selectedVariant.stock > 0
  );

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCart(product, selectedVariant, 1);
  };

  const handleBuyNow = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await addToCart(product, selectedVariant, 1);
    if (ok) navigate('/checkout');
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-card-hover">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <Link to={`/product/${product.slug || product.id}`} className="block h-full w-full">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-brand-50 to-fresh-100 text-brand-700">
              <span className="text-4xl">{product.category?.icon || '🛒'}</span>
              <span className="mt-1 text-[11px] font-medium text-brand-800">
                {product.category?.name || 'Grocery'}
              </span>
            </div>
          )}
        </Link>

        {/* Discount & Deal Badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1">
          {selectedVariant?.discount_percent > 0 && (
            <span className="rounded-lg bg-fresh-600 px-2 py-0.5 text-[11px] font-extrabold text-white shadow">
              {selectedVariant.discount_percent}% OFF
            </span>
          )}
          {product.is_todays_deal && (
            <span className="rounded-lg bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase text-brand-950 shadow">
              Deal
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm backdrop-blur transition hover:scale-105 hover:text-red-500"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-brand-700">
          <span className="truncate">{product.brand || product.category?.name || 'Local Fresh'}</span>
          {inStock ? (
            <span className="inline-flex shrink-0 items-center gap-0.5 text-fresh-700">
              <PackageCheck className="h-3 w-3" /> In Stock ({selectedVariant.stock})
            </span>
          ) : (
            <span className="shrink-0 text-red-600">Out of Stock</span>
          )}
        </div>

        <Link
          to={`/product/${product.slug || product.id}`}
          className="mt-1 line-clamp-2 font-display text-sm font-bold text-slate-900 transition hover:text-brand-700 sm:text-[15px]"
        >
          {product.name}
        </Link>

        <div className="mt-1.5">
          <RatingStars rating={product.rating_avg} count={product.rating_count} />
        </div>

        {/* Variant selector */}
        {product.variants?.length > 0 && (
          <div className="mt-2.5">
            <label className="sr-only" htmlFor={`var-${product.id}`}>
              Select pack size
            </label>
            <select
              id={`var-${product.id}`}
              value={selectedVariant?.id || ''}
              onChange={(e) => setSelectedVariantId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-brand-600 focus:outline-none"
            >
              {product.variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label} {v.stock <= 0 ? '(Out of Stock)' : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mt-3">
          <PriceDisplay
            originalPrice={selectedVariant?.original_price}
            discountedPrice={selectedVariant?.discounted_price}
            size="md"
          />
        </div>

        {/* Action buttons */}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3.5">
          <button
            type="button"
            disabled={!inStock}
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-2.5 py-2 text-xs font-bold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add to Cart
          </button>
          <button
            type="button"
            disabled={!inStock}
            onClick={handleBuyNow}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-brand-700 bg-brand-50 px-2.5 py-2 text-xs font-bold text-brand-800 transition hover:bg-brand-100 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
          >
            <Zap className="h-3.5 w-3.5" />
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
