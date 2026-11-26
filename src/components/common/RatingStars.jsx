import React from 'react';
import { Star } from 'lucide-react';

export function RatingStars({ rating = 0, count = 0, size = 'sm' }) {
  const num = Number(rating) || 0;
  const iconSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${num.toFixed(1)} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconSize} ${
              star <= Math.round(num)
                ? 'fill-amber-400 text-amber-400'
                : 'fill-slate-200 text-slate-200'
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-slate-600">
        {num > 0 ? num.toFixed(1) : 'New'}
        {count > 0 ? ` (${count})` : ''}
      </span>
    </div>
  );
}
