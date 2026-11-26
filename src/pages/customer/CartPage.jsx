import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, AlertTriangle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/currency';

export function CartPage() {
  const navigate = useNavigate();
  const { cartItems, summary, updateQuantity, removeFromCart } = useCart();
  const { user } = useAuth();

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand-700">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-brand-950">
          Your Shopping Cart is Empty
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Add fresh fruits, vegetables, staples, dairy, and household essentials to start your order.
        </p>
        <Link
          to="/search"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-bold text-white hover:bg-brand-800"
        >
          Browse Supermarket Products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-extrabold text-brand-950 sm:text-3xl">
        Shopping Cart ({summary.itemCount} item{summary.itemCount === 1 ? '' : 's'})
      </h1>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Cart Items */}
        <div className="space-y-3 lg:col-span-8">
          {cartItems.map((item) => (
            <div
              key={item.variantId}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center"
            >
              <Link
                to={`/product/${item.product.slug || item.product.id}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
              >
                {item.product.image_url ? (
                  <img
                    src={item.product.image_url}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-brand-50 text-3xl">
                    {item.product.category?.icon || '🛒'}
                  </div>
                )}
              </Link>

              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-brand-700">
                      {item.product.brand || item.product.category?.name}
                    </p>
                    <Link
                      to={`/product/${item.product.slug || item.product.id}`}
                      className="font-display text-base font-bold text-slate-900 hover:text-brand-700"
                    >
                      {item.product.name}
                    </Link>
                    <p className="text-xs font-medium text-slate-500">Pack: {item.variant.label}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.variantId)}
                    aria-label="Remove item"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {!item.inStock && (
                  <p className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
                    <AlertTriangle className="h-3.5 w-3.5" /> Only {item.variant.stock} left in stock
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-xl border border-slate-300 bg-slate-50">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      className="px-2.5 py-1.5 text-slate-700 hover:text-brand-800"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      className="px-2.5 py-1.5 text-slate-700 hover:text-brand-800"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="text-base font-extrabold text-brand-950">
                      {formatINR(item.lineTotal)}
                    </p>
                    {item.discountPercent > 0 && (
                      <p className="text-xs text-slate-400">
                        <span className="line-through">{formatINR(item.lineOriginalTotal)}</span>{' '}
                        <span className="font-semibold text-fresh-700">
                          Save {formatINR(item.lineSavings)}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
            <h2 className="font-display text-lg font-extrabold text-brand-950">Price Summary</h2>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>MRP Total</span>
                <span>{formatINR(summary.originalSubtotal)}</span>
              </div>
              <div className="flex justify-between text-fresh-700">
                <span>Product Discount</span>
                <span>- {formatINR(summary.discountTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">{formatINR(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Home Delivery Charge</span>
                <span>
                  {summary.deliveryCharge === 0 ? (
                    <span className="font-bold text-fresh-700">FREE</span>
                  ) : (
                    formatINR(summary.deliveryCharge)
                  )}
                </span>
              </div>
              {summary.freeDeliveryAbove > 0 && summary.subtotal < summary.freeDeliveryAbove && (
                <p className="rounded-xl bg-brand-50 p-2.5 text-xs text-brand-800">
                  Add {formatINR(summary.freeDeliveryAbove - summary.subtotal)} more for FREE home
                  delivery!
                </p>
              )}
              <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-extrabold text-brand-950">
                <span>Total Amount</span>
                <span>{formatINR(summary.totalAmount)}</span>
              </div>
            </div>

            {!summary.meetsMinimumOrder && (
              <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                Minimum order amount is {formatINR(summary.minOrderAmount)}. Please add{' '}
                {formatINR(summary.minOrderAmount - summary.subtotal)} more to proceed.
              </div>
            )}

            <button
              type="button"
              disabled={!summary.allInStock || !summary.meetsMinimumOrder}
              onClick={() => navigate(user ? '/checkout' : '/login', { state: { from: '/checkout' } })}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-fresh-600 py-3.5 text-sm font-bold text-white shadow transition hover:bg-fresh-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {user ? 'Proceed to Checkout' : 'Login to Checkout'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
