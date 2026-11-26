import React from 'react';
import { useParams } from 'react-router-dom';
import { useStore } from '../../context/StoreContext';

const POLICIES = {
  returns: {
    title: 'Return & Refund Policy',
    sections: [
      {
        heading: 'Freshness & Quality Guarantee',
        body: 'At QUICK SUPERMARKET, if any delivered grocery item is damaged, expired, or incorrect, please contact our support team within 24 hours of delivery with your Order ID.',
      },
      {
        heading: 'Eligible Returns',
        body: 'Perishable items (fruits, vegetables, dairy) are eligible for instant replacement or refund upon verification at delivery or via customer support. Packaged goods must be unopened in original packaging.',
      },
      {
        heading: 'Refund Timelines',
        body: 'Approved refunds for UPI, Debit Card, or Credit Card orders are processed back to the original payment method via Razorpay within 5–7 business days. Cash on Delivery refunds may be settled via UPI/bank transfer or store replacement.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect only the information needed to deliver your groceries: name, email, mobile number, delivery addresses, and order history.',
      },
      {
        heading: 'Payment Security',
        body: 'QUICK SUPERMARKET never collects, views, or stores your Debit/Credit Card numbers, expiry dates, or CVV. All card and UPI transactions are processed securely by Razorpay.',
      },
      {
        heading: 'Data Protection',
        body: 'Customer accounts and delivery addresses are protected with row-level database access controls so only you and authorized store administrators fulfilling your order can view order details.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    sections: [
      {
        heading: 'Local Home Delivery Service',
        body: 'Orders are accepted only for serviceable Indian pincodes configured by QUICK SUPERMARKET. Prices are displayed in Indian Rupees (₹) and are subject to live stock availability.',
      },
      {
        heading: 'Order Acceptance & Cancellations',
        body: 'Customers may cancel eligible orders prior to dispatch/preparation. Store administrators reserve the right to cancel unavailable items and refund prepaid amounts in full.',
      },
      {
        heading: 'Pricing & Taxes',
        body: 'All prices are transparently computed on the server at checkout. Any applicable delivery fee and minimum order amount are displayed prior to payment confirmation.',
      },
    ],
  },
};

export function PolicyPage() {
  const { type } = useParams();
  const { settings } = useStore();
  const policy = POLICIES[type] || POLICIES.terms;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-brand-950">{policy.title}</h1>
      <p className="mt-1 text-xs text-slate-500">
        QUICK SUPERMARKET • {settings.shop_address || 'Local Indian Supermarket'}
      </p>

      <div className="mt-6 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
        {policy.sections.map((sec) => (
          <section key={sec.heading}>
            <h2 className="font-display text-lg font-bold text-brand-900">{sec.heading}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{sec.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
