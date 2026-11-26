import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../config/supabase';
import { useAuth } from './AuthContext';
import { useStore } from './StoreContext';
import { useToast } from './ToastContext';
import { calculateDiscount } from '../utils/currency';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'quick_guest_cart_v1';
const GUEST_WISHLIST_KEY = 'quick_guest_wishlist_v1';

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { products, settings, serviceablePincodes, selectedPincode } = useStore();
  const { showToast } = useToast();

  const [cartEntries, setCartEntries] = useState([]); // { productId, variantId, quantity }
  const [wishlistIds, setWishlistIds] = useState([]);
  const [syncing, setSyncing] = useState(false);

  // Load initial cart & wishlist (Supabase for signed-in user, localStorage for guests)
  useEffect(() => {
    let active = true;
    async function load() {
      if (user && isSupabaseConfigured) {
        setSyncing(true);
        try {
          // Merge any guest cart items into user's Supabase cart on login
          const rawGuest = localStorage.getItem(GUEST_CART_KEY);
          if (rawGuest) {
            const guestItems = JSON.parse(rawGuest);
            if (Array.isArray(guestItems) && guestItems.length > 0) {
              for (const g of guestItems) {
                await supabase
                  .from('cart_items')
                  .upsert(
                    {
                      user_id: user.id,
                      product_id: g.productId,
                      variant_id: g.variantId,
                      quantity: g.quantity,
                    },
                    { onConflict: 'user_id,variant_id' }
                  );
              }
              localStorage.removeItem(GUEST_CART_KEY);
            }
          }

          const [{ data: dbCart }, { data: dbWish }] = await Promise.all([
            supabase.from('cart_items').select('*').eq('user_id', user.id),
            supabase.from('wishlist_items').select('*').eq('user_id', user.id),
          ]);
          if (!active) return;
          setCartEntries(
            (dbCart || []).map((row) => ({
              productId: row.product_id,
              variantId: row.variant_id,
              quantity: row.quantity,
            }))
          );
          setWishlistIds((dbWish || []).map((w) => w.product_id));
        } finally {
          if (active) setSyncing(false);
        }
      } else {
        try {
          const guestCart = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
          const guestWish = JSON.parse(localStorage.getItem(GUEST_WISHLIST_KEY) || '[]');
          setCartEntries(Array.isArray(guestCart) ? guestCart : []);
          setWishlistIds(Array.isArray(guestWish) ? guestWish : []);
        } catch {
          setCartEntries([]);
          setWishlistIds([]);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user]);

  const persistGuestCart = (entries) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(entries));
  };

  const addToCart = useCallback(
    async (product, variant, quantity = 1) => {
      const targetVariant = variant || product.defaultVariant;
      if (!product?.is_available || !targetVariant || targetVariant.stock <= 0) {
        showToast('This item is currently out of stock.', 'error');
        return false;
      }

      const existing = cartEntries.find((e) => e.variantId === targetVariant.id);
      const nextQty = Math.min(targetVariant.stock, (existing?.quantity || 0) + quantity);

      if (existing && nextQty === existing.quantity) {
        showToast(`Maximum available stock (${targetVariant.stock}) already in cart.`, 'info');
        return false;
      }

      const nextEntries = existing
        ? cartEntries.map((e) => (e.variantId === targetVariant.id ? { ...e, quantity: nextQty } : e))
        : [...cartEntries, { productId: product.id, variantId: targetVariant.id, quantity: nextQty }];

      setCartEntries(nextEntries);
      showToast(`Added ${product.name} (${targetVariant.label}) to cart`, 'success');

      if (user && isSupabaseConfigured) {
        await supabase.from('cart_items').upsert(
          {
            user_id: user.id,
            product_id: product.id,
            variant_id: targetVariant.id,
            quantity: nextQty,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,variant_id' }
        );
      } else {
        persistGuestCart(nextEntries);
      }
      return true;
    },
    [cartEntries, showToast, user]
  );

  const updateQuantity = useCallback(
    async (variantId, newQty) => {
      if (newQty <= 0) {
        const nextEntries = cartEntries.filter((e) => e.variantId !== variantId);
        setCartEntries(nextEntries);
        if (user && isSupabaseConfigured) {
          await supabase.from('cart_items').delete().eq('user_id', user.id).eq('variant_id', variantId);
        } else {
          persistGuestCart(nextEntries);
        }
        return;
      }

      const prod = products.find((p) => p.variants.some((v) => v.id === variantId));
      const variant = prod?.variants.find((v) => v.id === variantId);
      const cappedQty = variant ? Math.min(variant.stock, newQty) : newQty;

      if (variant && newQty > variant.stock) {
        showToast(`Only ${variant.stock} units available in stock.`, 'info');
      }

      const nextEntries = cartEntries.map((e) =>
        e.variantId === variantId ? { ...e, quantity: cappedQty } : e
      );
      setCartEntries(nextEntries);

      if (user && isSupabaseConfigured) {
        await supabase
          .from('cart_items')
          .update({ quantity: cappedQty, updated_at: new Date().toISOString() })
          .eq('user_id', user.id)
          .eq('variant_id', variantId);
      } else {
        persistGuestCart(nextEntries);
      }
    },
    [cartEntries, products, showToast, user]
  );

  const removeFromCart = useCallback(
    async (variantId) => {
      const nextEntries = cartEntries.filter((e) => e.variantId !== variantId);
      setCartEntries(nextEntries);
      if (user && isSupabaseConfigured) {
        await supabase.from('cart_items').delete().eq('user_id', user.id).eq('variant_id', variantId);
      } else {
        persistGuestCart(nextEntries);
      }
      showToast('Item removed from cart', 'info');
    },
    [cartEntries, showToast, user]
  );

  const clearCart = useCallback(async () => {
    setCartEntries([]);
    if (user && isSupabaseConfigured) {
      await supabase.from('cart_items').delete().eq('user_id', user.id);
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
    }
  }, [user]);

  const toggleWishlist = useCallback(
    async (productId) => {
      const exists = wishlistIds.includes(productId);
      const next = exists ? wishlistIds.filter((id) => id !== productId) : [...wishlistIds, productId];
      setWishlistIds(next);

      if (user && isSupabaseConfigured) {
        if (exists) {
          await supabase.from('wishlist_items').delete().eq('user_id', user.id).eq('product_id', productId);
        } else {
          await supabase.from('wishlist_items').upsert(
            { user_id: user.id, product_id: productId },
            { onConflict: 'user_id,product_id' }
          );
        }
      } else {
        localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
      }
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
    },
    [wishlistIds, user, showToast]
  );

  // Hydrate cart items with live product & variant pricing & stock
  const detailedItems = useMemo(() => {
    return cartEntries
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        const variant = product?.variants?.find((v) => v.id === entry.variantId);
        if (!product || !variant) return null;
        const pricing = calculateDiscount(variant.original_price, variant.discounted_price);
        return {
          ...entry,
          product,
          variant,
          unitOriginalPrice: pricing.originalPrice,
          unitPrice: pricing.finalPrice,
          discountPercent: pricing.discountPercent,
          lineOriginalTotal: pricing.originalPrice * entry.quantity,
          lineTotal: pricing.finalPrice * entry.quantity,
          lineSavings: pricing.savings * entry.quantity,
          inStock: Boolean(product.is_available && variant.is_available && variant.stock >= entry.quantity),
        };
      })
      .filter(Boolean);
  }, [cartEntries, products]);

  const summary = useMemo(() => {
    const itemCount = detailedItems.reduce((sum, item) => sum + item.quantity, 0);
    const originalSubtotal = detailedItems.reduce((sum, item) => sum + item.lineOriginalTotal, 0);
    const subtotal = detailedItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const discountTotal = Math.max(0, originalSubtotal - subtotal);

    const pincodeRow = serviceablePincodes.find((p) => p.pincode === selectedPincode && p.is_active);
    const baseDeliveryCharge =
      pincodeRow?.delivery_charge_override !== null && pincodeRow?.delivery_charge_override !== undefined
        ? Number(pincodeRow.delivery_charge_override)
        : Number(settings.delivery_charge || 0);

    const freeAbove = Number(settings.free_delivery_above || 0);
    const deliveryCharge =
      detailedItems.length === 0
        ? 0
        : freeAbove > 0 && subtotal >= freeAbove
        ? 0
        : baseDeliveryCharge;

    const totalAmount = subtotal + deliveryCharge;
    const minOrderAmount = Number(settings.min_order_amount || 0);
    const meetsMinimumOrder = minOrderAmount <= 0 || subtotal >= minOrderAmount;

    return {
      itemCount,
      originalSubtotal,
      subtotal,
      discountTotal,
      deliveryCharge,
      totalAmount,
      minOrderAmount,
      freeDeliveryAbove: freeAbove,
      meetsMinimumOrder,
      allInStock: detailedItems.every((i) => i.inStock),
    };
  }, [detailedItems, serviceablePincodes, selectedPincode, settings]);

  return (
    <CartContext.Provider
      value={{
        cartItems: detailedItems,
        rawCartEntries: cartEntries,
        wishlistIds,
        summary,
        syncing,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
