import React, { useMemo } from 'react';
import { HeroBanner } from '../../components/home/HeroBanner';
import { CategoryGrid } from '../../components/home/CategoryGrid';
import { PromoBanners } from '../../components/home/PromoBanners';
import { ProductSection } from '../../components/home/ProductSection';
import { PopularBrands } from '../../components/home/PopularBrands';
import { DeliveryPromise } from '../../components/home/DeliveryPromise';
import { useStore } from '../../context/StoreContext';

export function HomePage() {
  const { products, loading } = useStore();

  const sections = useMemo(() => {
    const active = products.filter((p) => p.is_available);
    const todaysDeals = active.filter((p) => p.is_todays_deal || p.maxDiscount > 0).slice(0, 8);
    const bestSellers = active
      .filter((p) => p.is_best_seller || Number(p.sales_count) > 0)
      .sort((a, b) => (Number(b.sales_count) || 0) - (Number(a.sales_count) || 0))
      .slice(0, 8);
    const recommended = active.filter((p) => p.is_recommended || p.is_featured).slice(0, 8);
    const newlyAdded = [...active]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 8);
    const discountOffers = [...active]
      .filter((p) => p.maxDiscount > 0)
      .sort((a, b) => b.maxDiscount - a.maxDiscount)
      .slice(0, 8);

    return { todaysDeals, bestSellers, recommended, newlyAdded, discountOffers };
  }, [products]);

  return (
    <div>
      <HeroBanner />

      <CategoryGrid limit={12} />

      <PromoBanners />

      {loading ? (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-64 animate-pulse rounded-2xl bg-slate-200" />
            ))}
          </div>
        </div>
      ) : (
        <>
          <ProductSection
            title="Today's Special Deals"
            subtitle="Handpicked daily savings across groceries and essentials"
            products={sections.todaysDeals}
            viewAllTo="/search?discounted=true"
            emptyMessage="No special deals added yet. Mark products as 'Today's Deal' or add discounted prices in Admin Dashboard."
          />

          <ProductSection
            title="Best-Selling Products"
            subtitle="Most ordered staples and household favorites in your area"
            products={sections.bestSellers}
            viewAllTo="/search?sort=popularity"
            emptyMessage="Best-selling items will appear here as orders are placed or featured by Admin."
          />

          <ProductSection
            title="Recommended For Your Kitchen"
            subtitle="Everyday essentials picked for Indian households"
            products={sections.recommended}
            viewAllTo="/search"
            emptyMessage="Recommended groceries configured in Admin Dashboard will appear here."
          />

          <ProductSection
            title="Newly Added Products"
            subtitle="Fresh stock just added to QUICK SUPERMARKET"
            products={sections.newlyAdded}
            viewAllTo="/search?sort=newest"
            emptyMessage="Newly added supermarket products will appear here automatically."
          />

          <ProductSection
            title="Top Discount Offers"
            subtitle="Best percentage savings in INR across all categories"
            products={sections.discountOffers}
            viewAllTo="/search?sort=discount&discounted=true"
            emptyMessage="Discounted products will appear here once original and discounted prices are configured."
          />
        </>
      )}

      <PopularBrands />

      <DeliveryPromise />
    </div>
  );
}
