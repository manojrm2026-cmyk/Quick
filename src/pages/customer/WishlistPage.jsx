import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from '../../components/product/ProductCard';

export function WishlistPage() {
  const { wishlistIds } = useCart();
  const { products } = useStore();

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-2xl font-extrabold text-brand-950 sm:text-3xl">
        My Wishlist ({savedProducts.length})
      </h1>
      <p className="mt-1 text-sm text-slate-500">Your saved grocery items for quick reordering</p>

      {savedProducts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-base font-bold text-slate-700">Your wishlist is empty</p>
          <Link
            to="/search"
            className="mt-4 inline-block rounded-xl bg-brand-700 px-5 py-2.5 text-xs font-bold text-white"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
