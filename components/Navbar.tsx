'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount } = useCart();
  const [isOpen, setIsOpen] = useState(false);

  // Helper to format role names to be reader-friendly
  const formatRole = (role: string) => {
    if (role === 'RestaurantOwner') return 'Restaurant Owner';
    return role;
  };

  // Helper to get role badge styling
  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'bg-rose-500/10 text-rose-500 border border-rose-500/20';
      case 'RestaurantOwner':
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      default:
        return 'bg-orange-500/10 text-orange-500 border border-orange-500/20';
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/75 dark:border-zinc-900 dark:bg-zinc-950/75 backdrop-blur-md transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo & Desktop Nav Links */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="h-10 w-10 flex items-center justify-center rounded-xl bg-gradient-to-tr from-orange-600 via-orange-500 to-amber-500 text-white font-extrabold text-2xl shadow-md shadow-orange-500/20 active:scale-95 transition-transform">
                t
              </span>
              <span className="text-xl font-extrabold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-zinc-300 bg-clip-text text-transparent tracking-tight">
                talabat
              </span>
            </Link>

            {/* Desktop Navigation Links (Only shown when authenticated) */}
            {isAuthenticated && user && (
              <nav className="hidden md:flex items-center gap-6 ml-4">
                <Link
                  href="/"
                  className="text-sm font-semibold text-slate-600 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400 transition-colors"
                >
                  Home
                </Link>
                <Link
                  href="/cart"
                  className="relative text-sm font-semibold text-slate-600 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400 transition-colors flex items-center gap-1.5"
                >
                  Cart
                  {cartCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1.5 text-[10px] font-bold text-white animate-scale-in">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <Link
                  href="/orders"
                  className="text-sm font-semibold text-slate-600 hover:text-orange-600 dark:text-zinc-300 dark:hover:text-orange-400 transition-colors"
                >
                  My Orders
                </Link>
              </nav>
            )}
          </div>

          {/* Desktop Right Actions */}
          <nav className="hidden md:flex items-center gap-6">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-4">
                {/* User Info */}
                <div className="flex items-center gap-3">
                  <div className="flex flex-col text-right">
                    <span className="text-sm font-semibold text-slate-700 dark:text-zinc-200">
                      {user.firstName} {user.lastName}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-zinc-500">
                      {user.email}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${getRoleBadgeStyle(user.role)}`}>
                    {formatRole(user.role)}
                  </span>
                </div>
                
                {/* Vertical Divider */}
                <span className="h-5 w-px bg-slate-200 dark:bg-zinc-800" />

                {/* Logout Button */}
                <button
                  onClick={logout}
                  className="inline-flex items-center justify-center text-sm font-semibold text-slate-600 hover:text-red-500 dark:text-zinc-400 dark:hover:text-red-400 transition-colors py-2 px-3 rounded-lg hover:bg-slate-50 dark:hover:bg-zinc-900 cursor-pointer"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white transition-colors px-4 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-zinc-900/50"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-semibold bg-orange-50 border border-orange-100 hover:bg-orange-100 text-orange-600 dark:bg-orange-950/20 dark:border-orange-900/30 dark:hover:bg-orange-950/40 dark:text-orange-400 transition-all px-4 py-2 rounded-xl shadow-sm hover:shadow active:scale-95"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-xl text-slate-400 hover:text-slate-500 hover:bg-slate-100 dark:text-zinc-500 dark:hover:text-zinc-400 dark:hover:bg-zinc-900 focus:outline-none transition-colors"
              aria-controls="mobile-menu"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden animate-fade-in border-t border-slate-100 dark:border-zinc-900 bg-white dark:bg-zinc-950" id="mobile-menu">
          <div className="space-y-3 px-4 pt-3 pb-4">
            
            {/* Authenticated Links in Mobile */}
            {isAuthenticated && user && (
              <div className="flex flex-col gap-1 border-b border-slate-100 dark:border-zinc-900 pb-3 mb-2">
                <Link
                  href="/"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-2 text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900 rounded-xl transition-colors"
                >
                  Home
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-2 text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900 rounded-xl transition-colors flex items-center justify-between"
                >
                  <span>Cart</span>
                  {cartCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1.5 text-[10px] font-bold text-white">
                      {cartCount}
                    </span>
                  )}
                </Link>
                <Link
                  href="/orders"
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-2 text-sm font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-900 rounded-xl transition-colors"
                >
                  My Orders
                </Link>
              </div>
            )}

            {isAuthenticated && user ? (
              <div className="flex flex-col gap-3">
                {/* User info */}
                <div className="p-3 bg-slate-50 dark:bg-zinc-900/50 rounded-2xl flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-800 dark:text-zinc-200">
                      {user.firstName} {user.lastName}
                    </span>
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${getRoleBadgeStyle(user.role)}`}>
                      {formatRole(user.role)}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 dark:text-zinc-500 break-all">
                    {user.email}
                  </span>
                </div>
                
                {/* Logout Button */}
                <button
                  onClick={() => {
                    setIsOpen(false);
                    logout();
                  }}
                  className="w-full text-center py-3 px-4 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all border border-red-500/10 cursor-pointer"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center py-3 px-4 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:text-zinc-300 dark:hover:bg-zinc-900 transition-colors border border-slate-200/50 dark:border-zinc-800"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center py-3 px-4 rounded-xl text-sm font-semibold bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md shadow-orange-600/10 transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
