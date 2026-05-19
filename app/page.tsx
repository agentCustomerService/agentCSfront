'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { restaurantService, Restaurant } from '@/services/restaurantService';
import { RestaurantCard } from '@/components/RestaurantCard';

export default function Home() {
  const { user, isAuthenticated, isLoading: authLoading, isInitialized } = useAuth();
  
  // Food Discovery States
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [errorRestaurants, setErrorRestaurants] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch approved restaurants upon successful authentication
  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      const fetchRestaurants = async () => {
        setLoadingRestaurants(true);
        setErrorRestaurants(null);
        try {
          const data = await restaurantService.getRestaurants();
          // Filter to show approved restaurants only (fallback to all if field doesn't exist)
          const approved = data.filter(
            (r) => r.isApproved === undefined || r.isApproved === true
          );
          setRestaurants(approved);
        } catch (err: unknown) {
          console.error('Error fetching restaurants:', err);
          const error = err as Error;
          setErrorRestaurants(
            error.message || 'Could not load restaurants. Please ensure the backend is running.'
          );
        } finally {
          setLoadingRestaurants(false);
        }
      };

      fetchRestaurants();
    }
  }, [isAuthenticated, isInitialized]);

  // Filtering helper
  const filteredRestaurants = restaurants.filter(
    (r) =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Render Skeletons during Loading
  const renderSkeletons = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((num) => (
        <div
          key={num}
          className="rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/50 dark:bg-zinc-950/50 p-6 animate-pulse space-y-5"
        >
          <div className="flex gap-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-200 dark:bg-zinc-800" />
            <div className="space-y-2 flex-1 py-1">
              <div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded w-3/4" />
              <div className="h-3 bg-slate-200 dark:bg-zinc-800 rounded w-1/2" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-3 bg-slate-200 dark:bg-zinc-800 rounded w-full" />
            <div className="h-3 bg-slate-200 dark:bg-zinc-800 rounded w-5/6" />
          </div>
          <div className="h-10 bg-slate-200 dark:bg-zinc-800 rounded-xl w-full mt-4" />
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-tr from-slate-50 via-slate-100 to-orange-50/10 dark:from-zinc-950 dark:via-zinc-900 dark:to-orange-950/5 py-12 px-4 sm:px-6 lg:px-8">
        
        {/* Decorative Background Elements */}
        <div className="absolute top-1/4 left-1/10 w-72 h-72 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/10 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-7xl mx-auto z-10 flex-1 flex flex-col justify-center">
          {authLoading || !isInitialized ? (
            // Session Checking Placeholder
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-orange-200 dark:border-zinc-800" />
                <div className="absolute inset-0 rounded-full border-4 border-t-orange-600 dark:border-t-orange-400 animate-spin" />
              </div>
              <p className="text-sm font-semibold tracking-wider uppercase text-orange-600/70 dark:text-orange-400/70 animate-pulse">
                Loading culinary world...
              </p>
            </div>
          ) : isAuthenticated && user ? (
            // AUTHENTICATED STATE: FOOD DISCOVERY HOME PAGE
            <div className="space-y-10 animate-fade-in text-left">
              {/* Welcoming and Search Header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-200/50 dark:border-zinc-800/50">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-orange-50 dark:bg-orange-950/25 text-orange-700 dark:text-orange-400 border border-orange-100 dark:border-orange-900/25">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                    Hi, {user.firstName}!
                  </span>
                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Explore{' '}
                    <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-500 dark:from-orange-400 dark:via-amber-400 dark:to-yellow-400 bg-clip-text text-transparent">
                      Top Kitchens
                    </span>
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-zinc-400">
                    Savor premium menus cooked with high-quality local ingredients.
                  </p>
                </div>

                {/* Local Search Input */}
                <div className="w-full md:w-80 shrink-0">
                  <Input
                    placeholder="Search restaurants, description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="py-2.5 rounded-2xl shadow-sm"
                  />
                </div>
              </div>

              {/* Error State */}
              {errorRestaurants ? (
                <div className="p-6 rounded-3xl border border-red-200/30 bg-red-500/5 backdrop-blur-sm max-w-xl mx-auto text-center space-y-4 animate-shake mt-8">
                  <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-red-500">Service Unreachable</h3>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
                    {errorRestaurants}
                  </p>
                  <Button
                    onClick={() => {
                      setLoadingRestaurants(true);
                      setErrorRestaurants(null);
                      restaurantService
                        .getRestaurants()
                        .then((data) =>
                          setRestaurants(
                            data.filter((r) => r.isApproved === undefined || r.isApproved === true)
                          )
                        )
                        .catch((err) => setErrorRestaurants(err.message))
                        .finally(() => setLoadingRestaurants(false));
                    }}
                    variant="outline"
                    className="py-2 px-4 text-xs font-semibold mx-auto border-red-500/20 hover:bg-red-500/10 text-red-500"
                  >
                    Try Reconnecting
                  </Button>
                </div>
              ) : loadingRestaurants ? (
                // Skeletons Loading state
                renderSkeletons()
              ) : filteredRestaurants.length === 0 ? (
                // Empty state
                <div className="p-12 text-center rounded-3xl border border-dashed border-slate-200 dark:border-zinc-800 bg-white/30 dark:bg-zinc-950/30 max-w-md mx-auto mt-8 space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center mx-auto">
                    🔍
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-zinc-200">No Restaurants Found</h3>
                  <p className="text-xs text-slate-400 dark:text-zinc-500">
                    {"We couldn't find any approved restaurants matching \"" + searchQuery + "\". Try using different terms."}
                  </p>
                </div>
              ) : (
                // Restaurant Grid
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredRestaurants.map((restaurant) => (
                    <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            // PUBLIC STATE: WELCOME HERO (Not Logged In)
            <div className="text-center space-y-12 py-12">
              <div className="space-y-6 max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/20 text-xs font-bold text-amber-700 dark:text-amber-400">
                  ⭐ Welcome to talabat v1.0
                </div>

                <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                  A Premium{' '}
                  <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-500 dark:from-orange-400 dark:via-amber-400 dark:to-yellow-400 bg-clip-text text-transparent">
                    Culinary Voyage
                  </span>{' '}
                  Awaits
                </h1>

                <p className="text-lg text-slate-500 dark:text-zinc-400 max-w-xl mx-auto">
                  Experience elite food services, gorgeous restaurant menus, and simple reservations. Register today to unlock exclusive ordering dashboards.
                </p>
              </div>

              {/* Action Buttons (Strictly Public) */}
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-center animate-fade-in-up">
                <Link href="/register" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full sm:w-[180px] shadow-lg">
                    Join talabat
                  </Button>
                </Link>
                <Link href="/login" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-[180px]">
                    Member Sign In
                  </Button>
                </Link>
              </div>

              {/* Service Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left mt-16 max-w-4xl mx-auto">
                {/* Customer Info */}
                <div className="p-8 rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-sm space-y-4 hover:border-orange-500/20 hover:shadow-lg transition-all duration-300 group">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-200">
                    For Customers
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
                    Unlock table bookings, curate restaurant reviews, browse bespoke digital menu portfolios, and order meal requests in real-time.
                  </p>
                </div>

                {/* Restaurant Owner Info */}
                <div className="p-8 rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-sm space-y-4 hover:border-amber-500/20 hover:shadow-lg transition-all duration-300 group">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-200">
                    For Restaurant Visionaries
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
                    Host your food portfolio online, configure dynamic menus, edit operating slots, review incoming orders, and track revenue parameters in real-time.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-100 dark:border-zinc-900 bg-white dark:bg-zinc-950 text-center text-xs text-slate-400 dark:text-zinc-500">
        © 2026 talabat Inc. Crafted with Premium aesthetics. All Rights Reserved.
      </footer>
    </div>
  );
}
