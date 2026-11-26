import React from 'react';

const FAQS = [
  {
    q: 'Does QUICK SUPERMARKET offer store pickup or home delivery?',
    a: 'We operate on Home Delivery Only. Your groceries are packed fresh and delivered straight to your doorstep within our serviceable local pincodes.',
  },
  {
    q: 'How do I check if my area is eligible for delivery?',
    a: 'Click "Select Pincode" in the top navigation bar or check our Delivery Information page and enter your 6-digit Indian pincode.',
  },
  {
    q: 'What payment methods are supported?',
    a: 'You can pay using Cash on Delivery (COD), UPI (Google Pay, PhonePe, Paytm, BHIM), Debit Cards, or Credit Cards via secure Razorpay checkout.',
  },
  {
    q: 'Are card numbers or CVV stored on your website?',
    a: 'Never. All online payments go directly through Razorpay encrypted checkout and are verified securely on our backend.',
  },
  {
    q: 'Can I cancel my order after placing it?',
    a: 'Yes, orders in "Order Placed" or "Order Confirmed" status can be cancelled directly from your Order Details page.',
  },
];

export function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-brand-950">
        Frequently Asked Questions
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Everything you need to know about shopping at QUICK SUPERMARKET
      </p>

      <div className="mt-6 space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
            <h2 className="font-display text-base font-bold text-brand-950">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
