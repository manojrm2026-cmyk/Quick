import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  User,
  MapPin,
  Heart,
  Package,
  LogOut,
  ShieldCheck,
  ChevronDown,
  Menu,
  X,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../utils/currency';
import { isSupabaseConfigured } from '../../config/supabase';

export function Navbar() {
  const navigate = useNavigate();
  const { user, profile, isAdmin, signOut } = useAuth();
  const { categories, settings, selectedPincode, updateSelectedPincode, checkPincodeServiceability } =
    useStore();
  const { summary, wishlistIds } = useCart();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [pincodeModalOpen, setPincodeModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState(selectedPincode);
  const [pinCheckResult, setPinCheckResult] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('q', searchTerm.trim());
    if (selectedCat) params.set('category', selectedCat);
    navigate(`/search?${params.toString()}`);
  };

  const handleVerifyPincode = (e) => {
    e.preventDefault();
    const result = checkPincodeServiceability(pinInput);
    setPinCheckResult(result);
    if (result.valid) {
      updateSelectedPincode(pinInput.trim());
    }
  };

  const handleLogout = async () => {
    await signOut();
    setAccountMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 shadow-md">
      {!isSupabaseConfigured && (
        <div className="bg-amber-500 px-3 py-1.5 text-center text-xs font-semibold text-amber-950">
          Setup Notice: Supabase environment keys are not configured yet. Add them to <code>.env</code>{' '}
          (see README) to enable live database, authentication, and orders.
        </div>
      )}

      {/* Primary Dark Green Header (Amazon-inspired) */}
      <div className="bg-brand-950 text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-3 py-2.5 sm:gap-4 sm:px-6">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open categories menu"
            className="rounded-lg p-2 text-brand-100 hover:bg-brand-900 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Brand Logo */}
          <div className="shrink-0">
            <Logo variant="dark" customLogoUrl={settings.custom_logo_url} />
          </div>

          {/* Local Delivery Pincode Selector */}
          <button
            type="button"
            onClick={() => {
              setPinInput(selectedPincode);
              setPinCheckResult(selectedPincode ? checkPincodeServiceability(selectedPincode) : null);
              setPincodeModalOpen(true);
            }}
            className="hidden items-center gap-1.5 rounded-xl border border-brand-800 bg-brand-900/70 px-3 py-1.5 text-left transition hover:border-brand-500 md:flex"
          >
            <MapPin className="h-4 w-4 shrink-0 text-brand-300" />
            <div className="leading-tight">
              <div className="text-[10px] text-brand-200">Home Delivery</div>
              <div className="text-xs font-bold text-white">
                {selectedPincode ? `Pincode ${selectedPincode}` : 'Select Pincode'}
              </div>
            </div>
          </button>

          {/* Search Bar (Desktop & Tablet) */}
          <form
            onSubmit={handleSearch}
            className="hidden flex-1 overflow-hidden rounded-xl bg-white shadow-sm ring-2 ring-transparent focus-within:ring-brand-400 sm:flex"
          >
            <select
              aria-label="Filter search by category"
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="max-w-[140px] border-r border-slate-200 bg-slate-100 px-2.5 py-2 text-xs font-medium text-slate-700 focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories
                .filter((c) => c.is_active !== false)
                .map((cat) => (
                  <option key={cat.id || cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
            </select>
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search rice, fruits, milk, biscuits, cooking oil, brands..."
              className="w-full px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search groceries"
              className="flex items-center gap-1.5 bg-fresh-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-fresh-600"
            >
              <Search className="h-4 w-4" />
              <span className="hidden lg:inline">Search</span>
            </button>
          </form>

          {/* Right Actions */}
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="relative hidden items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-medium text-brand-100 hover:bg-brand-900 sm:inline-flex"
              title="Saved Wishlist"
            >
              <Heart className="h-5 w-5 text-brand-300" />
              {wishlistIds.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-fresh-500 px-1 text-[10px] font-bold text-white">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {/* Auth / Account */}
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="flex items-center gap-1.5 rounded-xl border border-brand-800 bg-brand-900/60 px-2.5 py-1.5 text-left hover:border-brand-500"
                >
                  <User className="h-4 w-4 text-brand-300" />
                  <div className="hidden leading-tight md:block">
                    <div className="text-[10px] text-brand-200">
                      Hello, {profile?.full_name?.split(' ')[0] || 'Customer'}
                    </div>
                    <div className="flex items-center gap-0.5 text-xs font-bold text-white">
                      Account & Orders <ChevronDown className="h-3 w-3" />
                    </div>
                  </div>
                </button>

                {accountMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setAccountMenuOpen(false)}
                    />
                    <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 text-slate-800 shadow-2xl">
                      <div className="border-b border-slate-100 px-3 py-2">
                        <p className="truncate text-sm font-bold text-brand-950">
                          {profile?.full_name || 'Customer'}
                        </p>
                        <p className="truncate text-xs text-slate-500">{user.email}</p>
                      </div>
                      <Link
                        to="/account"
                        onClick={() => setAccountMenuOpen(false)}
                        className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-brand-50"
                      >
                        <User className="h-4 w-4 text-brand-700" /> My Profile & Addresses
                      </Link>
                      <Link
                        to="/orders"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-brand-50"
                      >
                        <Package className="h-4 w-4 text-brand-700" /> My Orders & Tracking
                      </Link>
                      <Link
                        to="/wishlist"
                        onClick={() => setAccountMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm hover:bg-brand-50"
                      >
                        <Heart className="h-4 w-4 text-brand-700" /> Saved Wishlist
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setAccountMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl bg-brand-50 px-3 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-100"
                        >
                          <ShieldCheck className="h-4 w-4 text-brand-700" /> Admin Dashboard
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-900 sm:text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-fresh-500 px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-fresh-600 sm:text-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Cart Button */}
            <Link
              to="/cart"
              className="flex items-center gap-2 rounded-xl bg-brand-800 px-3 py-1.5 transition hover:bg-brand-700"
            >
              <div className="relative">
                <ShoppingCart className="h-5 w-5 text-white" />
                <span className="absolute -right-2 -top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-brand-950">
                  {summary.itemCount}
                </span>
              </div>
              <div className="hidden leading-tight lg:block">
                <div className="text-[10px] text-brand-200">Cart</div>
                <div className="text-xs font-bold text-white">{formatINR(summary.totalAmount)}</div>
              </div>
            </Link>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-brand-900 px-3 py-2 sm:hidden">
          <form onSubmit={handleSearch} className="flex overflow-hidden rounded-xl bg-white">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search groceries, brands, categories..."
              className="w-full px-3 py-2 text-sm text-slate-900 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="bg-fresh-500 px-3.5 text-white hover:bg-fresh-600"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Secondary Category & Quick Links Strip */}
      <nav
        aria-label="Quick supermarket categories"
        className="border-b border-brand-800 bg-brand-900 text-xs font-medium text-brand-50"
      >
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-3 py-2 sm:px-6">
          <Link
            to="/search"
            className="shrink-0 rounded-lg bg-brand-800 px-3 py-1 font-semibold text-white hover:bg-brand-700"
          >
            All Products
          </Link>
          <Link
            to="/search?discounted=true"
            className="shrink-0 rounded-lg px-2.5 py-1 text-amber-300 hover:bg-brand-800"
          >
            Today&apos;s Deals
          </Link>
          {categories
            .filter((c) => c.is_active !== false)
            .slice(0, 10)
            .map((cat) => (
              <Link
                key={cat.id || cat.slug}
                to={`/category/${cat.slug}`}
                className="shrink-0 rounded-lg px-2.5 py-1 transition hover:bg-brand-800 hover:text-white"
              >
                {cat.name}
              </Link>
            ))}
          <Link
            to="/delivery-info"
            className="ml-auto shrink-0 rounded-lg px-2.5 py-1 text-brand-200 hover:bg-brand-800 hover:text-white"
          >
            Delivery Areas
          </Link>
          <Link
            to="/contact"
            className="shrink-0 rounded-lg px-2.5 py-1 text-brand-200 hover:bg-brand-800 hover:text-white"
          >
            Support
          </Link>
          <Link
            to="/admin"
            className="shrink-0 rounded-lg border border-brand-700 px-2.5 py-1 text-brand-200 hover:bg-brand-800 hover:text-white"
          >
            Admin
          </Link>
        </div>
      </nav>

      {/* Pincode Modal */}
      {pincodeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-brand-950">
                Check Home Delivery Availability
              </h2>
              <button
                type="button"
                onClick={() => setPincodeModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              QUICK SUPERMARKET delivers locally. Enter your 6-digit Indian pincode to verify
              serviceability and delivery timing.
            </p>
            <form onSubmit={handleVerifyPincode} className="mt-4 flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit pincode"
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:border-brand-600 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-800"
              >
                Check
              </button>
            </form>
            {pinCheckResult && (
              <div
                className={`mt-4 flex items-start gap-2.5 rounded-xl p-3 text-sm ${
                  pinCheckResult.serviceable
                    ? 'bg-fresh-50 text-fresh-700'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {pinCheckResult.serviceable ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{pinCheckResult.message}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Drawer Categories */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-brand-950 px-4 py-4 text-white">
              <Logo variant="dark" compact />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1 text-brand-200 hover:bg-brand-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setPincodeModalOpen(true);
                }}
                className="mb-4 flex w-full items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2.5 text-left text-sm font-semibold text-brand-900"
              >
                <MapPin className="h-4 w-4 text-brand-700" />
                {selectedPincode ? `Delivering to ${selectedPincode}` : 'Check Delivery Pincode'}
              </button>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                Shop by Category
              </p>
              <div className="space-y-1">
                {categories
                  .filter((c) => c.is_active !== false)
                  .map((cat) => (
                    <Link
                      key={cat.id || cat.slug}
                      to={`/category/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-900"
                    >
                      <span className="text-lg">{cat.icon}</span>
                      <span>{cat.name}</span>
                    </Link>
                  ))}
              </div>
              <div className="mt-6 border-t border-slate-100 pt-4 space-y-1">
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  My Orders
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Customer Support
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-sm font-semibold text-brand-800 hover:bg-brand-50"
                >
                  Admin Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
