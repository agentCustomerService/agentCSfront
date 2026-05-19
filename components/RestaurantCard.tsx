'use client';

import React from 'react';
import Link from 'next/link';
import { Restaurant } from '@/services/restaurantService';
import { Button } from './ui/Button';

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant }) => {
  return (
    <div className="group relative overflow-hidden rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-sm p-6 shadow-md hover:shadow-xl hover:border-orange-500/20 transition-all duration-300 flex flex-col justify-between h-full">
      {/* Decorative Brand Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="space-y-4">
        {/* Top visual circle placeholder with first letter */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center font-extrabold text-xl shrink-0 group-hover:scale-110 transition-transform">
            {restaurant.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-zinc-100 group-hover:text-orange-500 transition-colors">
              {restaurant.name}
            </h3>
            {restaurant.phoneNumber && (
              <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-medium">
                📞 {restaurant.phoneNumber}
              </span>
            )}
          </div>
        </div>

        {/* Details */}
        <p className="text-sm text-slate-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
          {restaurant.description || 'No description available for this restaurant.'}
        </p>

        <div className="flex items-start gap-1.5 text-xs text-slate-400 dark:text-zinc-500">
          <svg
            className="w-4 h-4 text-orange-500/70 mt-0.5 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span className="line-clamp-1">{restaurant.address}</span>
        </div>
      </div>

      {/* View Menu Button */}
      <div className="mt-6 pt-4 border-t border-slate-100/60 dark:border-zinc-900/60">
        <Link href={`/restaurants/${restaurant.id}`} className="block w-full">
          <Button variant="outline" fullWidth className="group-hover:bg-orange-500 group-hover:text-white group-hover:border-orange-500 transition-all duration-300 py-2.5">
            View Menu
            <svg
              className="w-4 h-4 ml-1.5 transform group-hover:translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </Button>
        </Link>
      </div>
    </div>
  );
};
