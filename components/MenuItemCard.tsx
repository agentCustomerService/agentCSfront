'use client';

import React, { useState } from 'react';
import { MenuItem } from '@/services/menuService';
import { useCart } from '@/hooks/useCart';
import { Button } from './ui/Button';

interface MenuItemCardProps {
  item: MenuItem;
}

export const MenuItemCard: React.FC<MenuItemCardProps> = ({ item }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart(item, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-sm p-6 shadow-sm hover:shadow-md hover:border-orange-500/20 transition-all duration-300 flex flex-col justify-between h-full">
      
      <div className="space-y-4">
        {/* Category & Availability Badges */}
        <div className="flex justify-between items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-900 text-slate-500 dark:text-zinc-400">
            {item.category || 'General'}
          </span>
          
          <span
            className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              item.isAvailable
                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
            }`}
          >
            {item.isAvailable ? 'Available' : 'Out of Stock'}
          </span>
        </div>

        {/* Name and description */}
        <div className="space-y-1">
          <h3 className="font-bold text-base text-slate-800 dark:text-zinc-100 group-hover:text-orange-500 transition-colors">
            {item.name}
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {item.description || 'Delicately cooked with selected organic ingredients.'}
          </p>
        </div>
      </div>

      {/* Price and Add button */}
      <div className="mt-6 pt-4 border-t border-slate-100/60 dark:border-zinc-900/60 flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-xs text-slate-400 dark:text-zinc-500">Price</span>
          <span className="text-lg font-extrabold text-orange-600 dark:text-orange-500">
            ${item.price.toFixed(2)}
          </span>
        </div>

        <Button
          onClick={handleAdd}
          disabled={!item.isAvailable}
          variant={added ? 'glass' : 'primary'}
          className={`py-2 px-4 text-xs font-bold shrink-0 transition-all duration-300 ${
            added
              ? 'bg-emerald-600 hover:bg-emerald-600 text-white shadow-emerald-600/20'
              : ''
          }`}
        >
          {added ? (
            <span className="flex items-center gap-1">
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Added!
            </span>
          ) : (
            'Add to Cart'
          )}
        </Button>
      </div>
    </div>
  );
};
