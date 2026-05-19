'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Navbar } from '@/components/Navbar';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { restaurantService, Restaurant } from '@/services/restaurantService';
import { menuService, MenuItem } from '@/services/menuService';
import { MenuItemCard } from '@/components/MenuItemCard';

export default function RestaurantDetailPage() {
  const params = useParams();
  const restaurantId = params?.id as string;

  // States
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    if (restaurantId) {
      const loadDetails = async () => {
        setLoading(true);
        setError(null);
        try {
          // Parallel fetch to optimize page load speed
          const [restaurantData, menuData] = await Promise.all([
            restaurantService.getRestaurantById(restaurantId),
            menuService.getMenuByRestaurantId(restaurantId),
          ]);
          setRestaurant(restaurantData);
          setMenuItems(menuData);
        } catch (err: unknown) {
          console.error('Failed to load restaurant details:', err);
          const error = err as Error;
          setError(
            error.message ||
              'Unable to load the restaurant or menu items. Please verify the backend API is online.'
          );
        } finally {
          setLoading(false);
        }
      };

      loadDetails();
    }
  }, [restaurantId]);

  // Extract unique categories
  const categories = ['All', ...Array.from(new Set(menuItems.map((item) => item.category || 'General')))];

  // Filter items
  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'All' || (item.category || 'General') === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Loading Skeletons
  const renderSkeletons = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((num) => (
        <div
          key={num}
          className="rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/50 dark:bg-zinc-950/50 p-6 animate-pulse space-y-5"
        >
          <div className="flex justify-between items-center gap-2">
            <div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded w-1/4" />
            <div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded w-1/5" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded w-3/4" />
            <div className="h-3 bg-slate-200 dark:bg-zinc-800 rounded w-full" />
          </div>
          <div className="h-12 bg-slate-200 dark:bg-zinc-800 rounded-xl w-full mt-4" />
        </div>
      ))}
    </div>
  );

  return (
    <AuthGuard>
      <div className="flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-tr from-slate-50 via-slate-100 to-orange-50/10 dark:from-zinc-950 dark:via-zinc-900 dark:to-orange-950/5 py-12 px-4 sm:px-6 lg:px-8">
          {/* Glowing bubbles */}
          <div className="absolute top-1/4 left-1/10 w-72 h-72 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/10 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="w-full max-w-7xl mx-auto z-10 space-y-8 flex-1 flex flex-col">
            
            {/* Breadcrumb Navigation */}
            <div className="text-left">
              <Link
                href="/"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-orange-600 transition-colors"
              >
                ← Back to Restaurants
              </Link>
            </div>

            {/* Error State */}
            {error ? (
              <div className="p-8 rounded-3xl border border-red-200/30 bg-red-500/5 backdrop-blur-sm max-w-xl mx-auto text-center space-y-4 animate-shake mt-12">
                <div className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center mx-auto">
                  ⚠️
                </div>
                <h3 className="text-lg font-bold text-red-500">Failed to load Menu</h3>
                <p className="text-sm text-slate-500 dark:text-zinc-400">
                  {error}
                </p>
                <Link href="/">
                  <Button variant="outline" className="py-2.5 px-4 text-xs font-semibold mt-2">
                    Browse Other Restaurants
                  </Button>
                </Link>
              </div>
            ) : loading ? (
              // Loading State Skeletons
              <div className="space-y-8">
                {/* Header Skeleton */}
                <div className="rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/70 dark:bg-zinc-950/70 p-8 sm:p-10 animate-pulse space-y-4 text-left">
                  <div className="h-8 bg-slate-200 dark:bg-zinc-800 rounded w-1/3" />
                  <div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded w-2/3" />
                  <div className="h-4 bg-slate-200 dark:bg-zinc-800 rounded w-1/2" />
                </div>
                {renderSkeletons()}
              </div>
            ) : restaurant ? (
              // RESTAURANT AND MENU LOADED SUCCESS
              <div className="space-y-8 text-left">
                
                {/* 1. Restaurant Header Banner */}
                <div className="relative overflow-hidden rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/75 dark:bg-zinc-950/75 backdrop-blur-md shadow-lg p-8 sm:p-10">
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500" />
                  
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center font-extrabold text-2xl shrink-0">
                          {restaurant.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-800 dark:text-white">
                            {restaurant.name}
                          </h1>
                          <p className="text-xs text-slate-400 dark:text-zinc-500 mt-0.5">
                            Kitchen ID: #{restaurant.id}
                          </p>
                        </div>
                      </div>
                      
                      <p className="text-sm text-slate-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
                        {restaurant.description || 'Welcome to our gourmet ordering portfolio! Explore our selection of handpicked culinary masterpieces.'}
                      </p>

                      <div className="flex flex-wrap items-center gap-y-2 gap-x-4 pt-1 text-xs text-slate-400 dark:text-zinc-500 font-medium">
                        <span className="flex items-center gap-1">
                          📍 {restaurant.address}
                        </span>
                        {restaurant.phoneNumber && (
                          <span className="flex items-center gap-1 border-l border-slate-200 dark:border-zinc-800 pl-4">
                            📞 {restaurant.phoneNumber}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Menu discovery controls (Filters + Search) */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-slate-200/50 dark:border-zinc-800/50">
                  {/* Category tabs */}
                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-2 rounded-2xl text-xs font-semibold transition-all border ${
                          selectedCategory === category
                            ? 'bg-orange-500 text-white border-orange-500 shadow-md shadow-orange-500/10'
                            : 'bg-white/50 border-slate-100 hover:bg-white dark:bg-zinc-950/40 dark:border-zinc-900 dark:hover:bg-zinc-900 text-slate-600 dark:text-zinc-400'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>

                  {/* Search box */}
                  <div className="w-full md:w-72 shrink-0">
                    <Input
                      placeholder="Search dishes..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="py-2 rounded-xl shadow-sm"
                    />
                  </div>
                </div>

                {/* 3. Menu items grid */}
                {filteredItems.length === 0 ? (
                  // Empty dishes state
                  <div className="p-12 text-center rounded-3xl border border-dashed border-slate-200 dark:border-zinc-800 bg-white/30 dark:bg-zinc-950/30 max-w-md mx-auto mt-8 space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center mx-auto">
                      🍽️
                    </div>
                    <h3 className="font-bold text-slate-800 dark:text-zinc-200">No Dishes Available</h3>
                    <p className="text-xs text-slate-400 dark:text-zinc-500">
                      {"We couldn't find any menu items matching \"" + searchQuery + "\" in this category."}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredItems.map((item) => (
                      <MenuItemCard key={item.id} item={item} />
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}
