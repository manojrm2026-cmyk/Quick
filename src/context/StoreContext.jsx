import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { OFFICIAL_CATEGORIES } from '../config/constants';
import { isSupabaseConfigured } from '../config/supabase';
import { fetchCategories, fetchProducts } from '../services/productService';
import { fetchServiceablePincodes, fetchStoreSettings } from '../services/adminService';

const StoreContext = createContext(null);

const DEFAULT_SETTINGS = {
  id: 1,
  shop_name: 'QUICK SUPERMARKET',
  tagline: 'Your Daily Needs, Delivered Fast!',
  shop_address: '',
  support_phone: '',
  support_email: '',
  support_hours: '',
  gst_number: '',
  delivery_charge: 0,
  free_delivery_above: 0,
  min_order_amount: 0,
  estimated_delivery_text: 'Same-day local home delivery',
  delivery_timings: '',
  is_store_open: true,
  custom_logo_url: '',
};

export function StoreProvider({ children }) {
  const [categories, setCategories] = useState(OFFICIAL_CATEGORIES);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [serviceablePincodes, setServiceablePincodes] = useState([]);
  const [selectedPincode, setSelectedPincode] = useState(
    () => localStorage.getItem('quick_selected_pincode') || ''
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshStore = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cats, prods, storeSet, pins] = await Promise.all([
        fetchCategories(),
        fetchProducts({ onlyAvailable: false }),
        fetchStoreSettings(),
        fetchServiceablePincodes(),
      ]);
      setCategories(cats?.length ? cats : OFFICIAL_CATEGORIES);
      setProducts(prods || []);
      if (storeSet) setSettings({ ...DEFAULT_SETTINGS, ...storeSet });
      setServiceablePincodes(pins || []);
    } catch (err) {
      setError(err.message || 'Could not load store data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  const updateSelectedPincode = useCallback((pin) => {
    const cleaned = String(pin || '').trim();
    setSelectedPincode(cleaned);
    if (cleaned) {
      localStorage.setItem('quick_selected_pincode', cleaned);
    } else {
      localStorage.removeItem('quick_selected_pincode');
    }
  }, []);

  const checkPincodeServiceability = useCallback(
    (pin) => {
      const cleaned = String(pin || '').trim();
      if (!/^[1-9]\d{5}$/.test(cleaned)) {
        return { valid: false, serviceable: false, message: 'Enter a valid 6-digit Indian pincode.' };
      }
      if (!isSupabaseConfigured) {
        return {
          valid: true,
          serviceable: false,
          message: 'Connect Supabase & add serviceable pincodes in Admin Dashboard.',
        };
      }
      const match = serviceablePincodes.find((p) => p.pincode === cleaned && p.is_active);
      if (!match) {
        return {
          valid: true,
          serviceable: false,
          message: `Sorry, home delivery is not yet available for pincode ${cleaned}.`,
        };
      }
      return {
        valid: true,
        serviceable: true,
        area: match,
        message: `Home delivery available to ${match.area_name}${match.city ? `, ${match.city}` : ''} (${match.estimated_time || settings.estimated_delivery_text})`,
      };
    },
    [serviceablePincodes, settings.estimated_delivery_text]
  );

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        settings,
        serviceablePincodes,
        selectedPincode,
        updateSelectedPincode,
        checkPincodeServiceability,
        loading,
        error,
        refreshStore,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
