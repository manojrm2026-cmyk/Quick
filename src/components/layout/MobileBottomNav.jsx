import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, LayoutGrid, Search, ShoppingCart, User } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export function MobileBottomNav() {
  const { summary } = useCart();
  const { user } = useAuth();

  const itemClass = ({ isActive }) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition ${
      isActive ? 'text-brand-700 font-bold' : 'text-slate-500 hover:text-brand-700'
    }`;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
    >
      <NavLink to="/" end className={itemClass}>
        <Home className="h-5 w-5" />
        <span>Home</span>
      </NavLink>
      <NavLink to="/categories" className={itemClass}>
        <LayoutGrid className="h-5 w-5" />
        <span>Categories</span>
      </NavLink>
      <NavLink to="/search" className={itemClass}>
        <Search className="h-5 w-5" />
        <span>Search</span>
      </NavLink>
      <NavLink to="/cart" className={itemClass}>
        <div className="relative">
          <ShoppingCart className="h-5 w-5" />
          {summary.itemCount > 0 && (
            <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-fresh-600 px-1 text-[9px] font-bold text-white">
              {summary.itemCount}
            </span>
          )}
        </div>
        <span>Cart</span>
      </NavLink>
      <NavLink to={user ? '/account' : '/login'} className={itemClass}>
        <User className="h-5 w-5" />
        <span>Account</span>
      </NavLink>
    </nav>
  );
}
