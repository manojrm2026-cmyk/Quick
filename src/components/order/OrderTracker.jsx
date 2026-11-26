import React from 'react';
import { Check, XCircle } from 'lucide-react';

const ACTIVE_STEPS = [
  'Order Placed',
  'Order Confirmed',
  'Preparing Your Order',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
];

export function OrderTracker({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
        <XCircle className="h-6 w-6 shrink-0" />
        <div>
          <p className="text-sm font-extrabold">Order Cancelled</p>
          <p className="text-xs">
            This order was cancelled and any reserved product stock was restored.
          </p>
        </div>
      </div>
    );
  }

  const currentIdx = Math.max(0, ACTIVE_STEPS.indexOf(status));

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {ACTIVE_STEPS.map((step, index) => {
          const completed = index <= currentIdx;
          const current = index === currentIdx;

          return (
            <div key={step} className="relative flex flex-col items-start sm:items-center sm:text-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition ${
                  completed
                    ? 'bg-fresh-600 text-white shadow-sm ring-4 ring-fresh-100'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {completed ? <Check className="h-4 w-4" /> : index + 1}
              </div>
              <p
                className={`mt-2 text-xs leading-tight ${
                  current
                    ? 'font-extrabold text-brand-950'
                    : completed
                    ? 'font-bold text-fresh-700'
                    : 'font-medium text-slate-400'
                }`}
              >
                {step}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
