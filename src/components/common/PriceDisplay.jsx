import React from 'react';
import { calculateDiscount, formatINR } from '../../utils/currency';

export function PriceDisplay({ originalPrice, discountedPrice, size = 'md' }) {
  const { finalPrice, originalPrice: orig, discountPercent } = calculateDiscount(
    originalPrice,
    discountedPrice
  );

  const mainClass =
    size === 'lg'
      ? 'text-2xl font-extrabold text-brand-950'
      : size === 'sm'
      ? 'text-base font-bold text-brand-950'
      : 'text-lg font-extrabold text-brand-950';

  if (finalPrice <= 0 && orig <= 0) {
    return (
      <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
        Price configurable in Admin
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-baseline gap-2">
      <span className={mainClass}>{formatINR(finalPrice)}</span>
      {discountPercent > 0 && (
        <>
          <span className="text-xs text-slate-400 line-through">{formatINR(orig)}</span>
          <span className="rounded-md bg-fresh-100 px-1.5 py-0.5 text-[11px] font-bold text-fresh-700">
            {discountPercent}% OFF
          </span>
        </>
      )}
    </div>
  );
}
