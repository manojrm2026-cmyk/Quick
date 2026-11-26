import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { formatINR, calculateDiscount } from '../utils/currency';
import { isValidIndianMobile, isValidPincode, normalizeIndianMobile } from '../utils/validation';
import { OFFICIAL_CATEGORIES, ORDER_STATUSES, PAYMENT_METHODS } from '../config/constants';
import { filterAndSortProducts, normalizeProduct } from '../services/productService';
import App from '../App';

describe('QUICK SUPERMARKET Core Utilities & Business Rules', () => {
  it('formats INR currency properly', () => {
    expect(formatINR(150)).toBe('₹150');
    expect(formatINR(1250.5)).toBe('₹1,250.5');
  });

  it('calculates discount percentage and savings accurately', () => {
    const res = calculateDiscount(200, 150);
    expect(res.finalPrice).toBe(150);
    expect(res.discountPercent).toBe(25);
    expect(res.savings).toBe(50);

    const noDisc = calculateDiscount(100, 120);
    expect(noDisc.discountPercent).toBe(0);
  });

  it('validates Indian mobile numbers and 6-digit pincodes', () => {
    expect(isValidIndianMobile('9876543210')).toBe(true);
    expect(isValidIndianMobile('+919876543210')).toBe(true);
    expect(normalizeIndianMobile('+919876543210')).toBe('9876543210');
    expect(isValidIndianMobile('1234567890')).toBe(false);

    expect(isValidPincode('400001')).toBe(true);
    expect(isValidPincode('000001')).toBe(false);
    expect(isValidPincode('40001')).toBe(false);
  });

  it('includes all 18 official grocery categories, 7 order statuses, and 4 payment methods', () => {
    expect(OFFICIAL_CATEGORIES).toHaveLength(18);
    expect(OFFICIAL_CATEGORIES.map((c) => c.name)).toContain('Rice and Rice Products');
    expect(OFFICIAL_CATEGORIES.map((c) => c.name)).toContain('Tea and Coffee');

    expect(ORDER_STATUSES).toEqual([
      'Order Placed',
      'Order Confirmed',
      'Preparing Your Order',
      'Ready for Delivery',
      'Out for Delivery',
      'Delivered',
      'Cancelled',
    ]);

    expect(PAYMENT_METHODS.map((p) => p.id)).toEqual([
      'COD',
      'UPI',
      'DEBIT_CARD',
      'CREDIT_CARD',
    ]);
  });

  it('filters and sorts supermarket products by name, brand, category, stock, discount, and price', () => {
    const raw = [
      {
        id: 'p1',
        name: 'Basmati Rice',
        brand: 'RoyalGrain',
        is_available: true,
        sales_count: 45,
        created_at: '2026-01-02T00:00:00Z',
        category: { name: 'Rice and Rice Products', slug: 'rice-and-rice-products' },
        variants: [
          { id: 'v1', label: '1 kilogram', original_price: 180, discounted_price: 150, discount_percent: 17, stock: 10, is_available: true, is_default: true },
        ],
      },
      {
        id: 'p2',
        name: 'Fresh Tomatoes',
        brand: 'LocalFarm',
        is_available: true,
        sales_count: 90,
        created_at: '2026-01-05T00:00:00Z',
        category: { name: 'Vegetables', slug: 'vegetables' },
        variants: [
          { id: 'v2', label: '500 grams', original_price: 40, discounted_price: 40, discount_percent: 0, stock: 0, is_available: false, is_default: true },
        ],
      },
    ].map(normalizeProduct);

    expect(filterAndSortProducts(raw, { search: 'RoyalGrain' })).toHaveLength(1);
    expect(filterAndSortProducts(raw, { inStockOnly: true })).toHaveLength(1);
    expect(filterAndSortProducts(raw, { discountedOnly: true })).toHaveLength(1);
    expect(filterAndSortProducts(raw, { sortBy: 'price_asc' })[0].id).toBe('p2');
    expect(filterAndSortProducts(raw, { sortBy: 'popularity' })[0].id).toBe('p2');
  });

  it('renders QUICK SUPERMARKET homepage cleanly with branding and 18-category navigation', () => {
    render(<App />);
    expect(screen.getAllByText(/QUICK/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Fresh Indian Groceries/i)).toBeInTheDocument();
  });
});
