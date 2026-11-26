import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Zap,
  Truck,
  ShieldCheck,
  Minus,
  Plus,
  Star,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchProductByIdOrSlug,
  fetchProductReviews,
  submitProductReview,
} from '../../services/productService';
import { PriceDisplay } from '../../components/common/PriceDisplay';
import { RatingStars } from '../../components/common/RatingStars';

export function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { products, settings, refreshStore } = useStore();
  const { addToCart, wishlistIds, toggleWishlist } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(
    () => products.find((p) => p.slug === idOrSlug || p.id === idOrSlug) || null
  );
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [loading, setLoading] = useState(!product);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const fetched = await fetchProductByIdOrSlug(idOrSlug);
        const found = fetched || products.find((p) => p.slug === idOrSlug || p.id === idOrSlug) || null;
        if (!mounted) return;
        setProduct(found);
        if (found?.variants?.length) {
          setSelectedVariantId(found.defaultVariant?.id || found.variants[0].id);
        }
        if (found?.id) {
          const revs = await fetchProductReviews(found.id);
          if (mounted) setReviews(revs);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [idOrSlug, products]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Product not found</h1>
        <p className="mt-2 text-sm text-slate-600">
          This item may have been removed or is not yet added to the catalog.
        </p>
        <Link
          to="/search"
          className="mt-4 inline-block rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  const variant =
    product.variants?.find((v) => v.id === selectedVariantId) || product.defaultVariant;
  const inStock = Boolean(
    product.is_available && variant && variant.is_available && variant.stock > 0
  );
  const isWishlisted = wishlistIds.includes(product.id);

  const handleAddToCart = async () => {
    await addToCart(product, variant, quantity);
  };

  const handleBuyNow = async () => {
    const ok = await addToCart(product, variant, quantity);
    if (ok) navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      await submitProductReview({
        productId: product.id,
        userId: user.id,
        rating: reviewRating,
        comment: reviewComment,
      });
      showToast('Thank you for reviewing this product!', 'success');
      setReviewComment('');
      const revs = await fetchProductReviews(product.id);
      setReviews(revs);
      await refreshStore();
    } catch (err) {
      showToast(err.message || 'Could not submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-center gap-2 text-xs text-slate-500">
        <Link to="/" className="hover:text-brand-700">
          Home
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link to={`/category/${product.category.slug}`} className="hover:text-brand-700">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="truncate font-semibold text-slate-800">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-8 lg:grid-cols-12">
        {/* Image */}
        <div className="lg:col-span-5">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-slate-100">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-brand-50 to-fresh-100">
                <span className="text-7xl">{product.category?.icon || '🛒'}</span>
                <span className="mt-2 text-xs font-semibold text-brand-800">
                  {product.category?.name}
                </span>
              </div>
            )}
            {variant?.discount_percent > 0 && (
              <span className="absolute left-3 top-3 rounded-xl bg-fresh-600 px-3 py-1 text-xs font-extrabold text-white shadow">
                SAVE {variant.discount_percent}%
              </span>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              {product.brand && (
                <Link
                  to={`/search?brand=${encodeURIComponent(product.brand)}`}
                  className="text-xs font-extrabold uppercase tracking-wider text-brand-700 hover:underline"
                >
                  {product.brand}
                </Link>
              )}
              <h1 className="mt-1 font-display text-2xl font-extrabold text-brand-950 sm:text-3xl">
                {product.name}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:border-red-300 hover:text-red-500"
            >
              <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-4">
            <RatingStars rating={product.rating_avg} count={product.rating_count} size="md" />
            <span
              className={`rounded-lg px-2.5 py-0.5 text-xs font-bold ${
                inStock ? 'bg-fresh-100 text-fresh-700' : 'bg-red-100 text-red-700'
              }`}
            >
              {inStock ? `In Stock (${variant.stock} left)` : 'Currently Out of Stock'}
            </span>
          </div>

          <div className="mt-5 border-y border-slate-100 py-4">
            <PriceDisplay
              originalPrice={variant?.original_price}
              discountedPrice={variant?.discounted_price}
              size="lg"
            />
            <p className="mt-1 text-xs text-slate-500">Inclusive of applicable taxes (INR ₹)</p>
          </div>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">
                Select Pack Weight / Size
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const active = v.id === variant?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariantId(v.id);
                        setQuantity(1);
                      }}
                      className={`rounded-xl border px-4 py-2.5 text-left text-xs transition ${
                        active
                          ? 'border-brand-700 bg-brand-50 font-bold text-brand-950 ring-2 ring-brand-600/20'
                          : 'border-slate-200 bg-white font-medium text-slate-700 hover:border-brand-300'
                      }`}
                    >
                      <div>{v.label}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {v.stock > 0 ? `₹${v.discounted_price || v.original_price}` : 'Out of Stock'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2.5 text-slate-700 hover:text-brand-800"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(variant?.stock || 1, q + 1))}
                className="px-3 py-2.5 text-slate-700 hover:text-brand-800"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleAddToCart}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-bold text-white shadow transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              <ShoppingCart className="h-4 w-4" /> Add to Cart
            </button>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-extrabold text-brand-950 shadow transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              <Zap className="h-4 w-4" /> Buy Now
            </button>
          </div>

          {/* Description */}
          <div className="mt-6 rounded-2xl bg-slate-50 p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Product Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {product.description || 'Fresh grocery item from QUICK SUPERMARKET.'}
            </p>
          </div>

          {/* Delivery Highlights */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-xs text-slate-600">
              <Truck className="h-5 w-5 shrink-0 text-brand-700" />
              <span>{settings.estimated_delivery_text || 'Local home delivery available'}</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-xs text-slate-600">
              <ShieldCheck className="h-5 w-5 shrink-0 text-fresh-600" />
              <span>Cash on Delivery, UPI, Debit &amp; Credit Cards accepted</span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="font-display text-xl font-extrabold text-brand-950">
          Customer Ratings &amp; Reviews ({reviews.length})
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form onSubmit={handleReviewSubmit} className="space-y-3 rounded-2xl bg-slate-50 p-5 lg:col-span-5">
            <h3 className="font-display text-sm font-bold text-slate-900">Write a Review</h3>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Your Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`h-6 w-6 ${
                        star <= reviewRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'fill-slate-200 text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Comment</label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share freshness, packaging, or delivery experience..."
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm focus:border-brand-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="rounded-xl bg-brand-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-60"
            >
              {user ? (submittingReview ? 'Submitting...' : 'Submit Review') : 'Login to Review'}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet. Be the first customer to review!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl border border-slate-100 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      {rev.profile?.full_name || 'Verified Customer'}
                    </span>
                    <span className="text-xs text-slate-400">
                      {new Date(rev.created_at).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <div className="mt-1">
                    <RatingStars rating={rev.rating} />
                  </div>
                  {rev.comment && <p className="mt-2 text-sm text-slate-700">{rev.comment}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      <div className="mt-6">
        <Link to="/search" className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700">
          <ArrowLeft className="h-4 w-4" /> Continue Shopping
        </Link>
      </div>
    </div>
  );
}
