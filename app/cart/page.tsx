'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AuthGuard } from '@/components/AuthGuard';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/Button';
import { useCart } from '@/hooks/useCart';

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, clearCart, cartTotal, isInitialized } = useCart();
  const [checkoutSimulated, setCheckoutSimulated] = useState(false);

  const handleSimulateCheckout = () => {
    setCheckoutSimulated(true);
  };

  const handleDoneCheckout = () => {
    clearCart();
    setCheckoutSimulated(false);
  };

  const deliveryFee = cartTotal > 0 ? 5.0 : 0.0;
  const taxRate = 0.1; // 10% VAT
  const serviceTax = cartTotal * taxRate;
  const grandTotal = cartTotal + deliveryFee + serviceTax;

  return (
    <AuthGuard>
      <div className="flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-tr from-slate-50 via-slate-100 to-orange-50/10 dark:from-zinc-950 dark:via-zinc-900 dark:to-orange-950/5 py-12 px-4 sm:px-6 lg:px-8">
          {/* Decorative glows */}
          <div className="absolute top-1/4 left-1/10 w-72 h-72 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/10 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="w-full max-w-5xl mx-auto z-10 space-y-8 flex-1 flex flex-col">
            
            {/* Title Header */}
            <div className="text-left space-y-1">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                My{' '}
                <span className="bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-500 dark:from-orange-400 dark:via-amber-400 dark:to-yellow-400 bg-clip-text text-transparent">
                  Shopping Basket
                </span>
              </h1>
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                Manage your selected delicacies and prepare for order fulfillment.
              </p>
            </div>

            {/* Check if Hook initialized */}
            {!isInitialized ? (
              <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-4 border-orange-200 dark:border-zinc-800" />
                  <div className="absolute inset-0 rounded-full border-4 border-t-orange-600 dark:border-t-orange-400 animate-spin" />
                </div>
                <p className="text-xs font-semibold text-slate-400 dark:text-zinc-500 animate-pulse">
                  Restoring basket...
                </p>
              </div>
            ) : cartItems.length === 0 ? (
              // Empty State UI
              <div className="p-12 text-center rounded-3xl border border-dashed border-slate-200 dark:border-zinc-800 bg-white/30 dark:bg-zinc-950/30 max-w-md mx-auto my-auto space-y-6 animate-fade-in-up">
                <div className="w-16 h-16 rounded-3xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center mx-auto text-3xl shrink-0">
                  🛒
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-200">Your Basket is Empty</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs mx-auto leading-relaxed">
                    {"Looks like you haven't added any meals to your basket yet. Go back and explore mouth-watering approved menus!"}
                  </p>
                </div>
                <Link href="/" className="block">
                  <Button variant="primary" className="py-2.5 px-6 shadow-md shadow-orange-500/10 mx-auto">
                    Browse Restaurants
                  </Button>
                </Link>
              </div>
            ) : (
              // Active Cart Columns Grid
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* 1. Left items list column */}
                <div className="lg:col-span-2 space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.menuItem.id}
                      className="group relative overflow-hidden rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md p-5 sm:p-6 shadow-sm hover:shadow hover:border-orange-500/10 transition-all duration-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left"
                    >
                      <div className="absolute top-0 left-0 bottom-0 w-1 bg-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                      
                      {/* Dish Details */}
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-base text-slate-800 dark:text-zinc-100">
                            {item.menuItem.name}
                          </h3>
                          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-900 text-slate-500 dark:text-zinc-400">
                            {item.menuItem.category || 'General'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 dark:text-zinc-500 line-clamp-1 leading-relaxed">
                          {item.menuItem.description || 'Delicately cooked with selected organic ingredients.'}
                        </p>
                        <span className="text-sm font-extrabold text-orange-600 dark:text-orange-500 block">
                          ${item.menuItem.price.toFixed(2)} each
                        </span>
                      </div>

                      {/* Controls Area */}
                      <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-zinc-900">
                        {/* Quantity clickers */}
                        <div className="flex items-center gap-2.5 bg-slate-100 dark:bg-zinc-900 p-1.5 rounded-2xl">
                          <button
                            onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                            className="w-7 h-7 rounded-xl flex items-center justify-center text-sm font-bold bg-white dark:bg-zinc-950 hover:bg-orange-500 hover:text-white text-slate-600 dark:text-zinc-400 border border-slate-200/20 dark:border-zinc-800/80 cursor-pointer transition-colors shadow-sm"
                          >
                            -
                          </button>
                          <span className="text-sm font-extrabold px-1.5 w-6 text-center text-slate-800 dark:text-zinc-200">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                            className="w-7 h-7 rounded-xl flex items-center justify-center text-sm font-bold bg-white dark:bg-zinc-950 hover:bg-orange-500 hover:text-white text-slate-600 dark:text-zinc-400 border border-slate-200/20 dark:border-zinc-800/80 cursor-pointer transition-colors shadow-sm"
                          >
                            +
                          </button>
                        </div>

                        {/* Calculated Subtotal */}
                        <div className="text-right min-w-[70px]">
                          <span className="text-xs text-slate-400 dark:text-zinc-500 block">Subtotal</span>
                          <span className="text-sm font-extrabold text-slate-700 dark:text-zinc-200">
                            ${(item.menuItem.price * item.quantity).toFixed(2)}
                          </span>
                        </div>

                        {/* Remove trash icon */}
                        <button
                          onClick={() => removeFromCart(item.menuItem.id)}
                          className="w-8 h-8 rounded-xl flex items-center justify-center border border-red-500/10 hover:border-red-500/20 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer shadow-sm shrink-0"
                          title="Remove item"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Left Column footer actions */}
                  <div className="flex justify-between items-center gap-4 pt-2">
                    <Link
                      href="/"
                      className="text-xs font-semibold text-orange-600 hover:text-orange-500 dark:text-orange-400 transition-colors"
                    >
                      ← Keep adding dishes
                    </Link>
                    
                    <button
                      onClick={clearCart}
                      className="text-xs font-semibold text-red-500 hover:text-red-400 transition-colors cursor-pointer"
                    >
                      Clear Basket
                    </button>
                  </div>
                </div>

                {/* 2. Right order summary column */}
                <div className="space-y-4">
                  <div className="relative overflow-hidden rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/75 dark:bg-zinc-950/75 backdrop-blur-md p-6 sm:p-8 text-left shadow-lg">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-amber-500" />
                    
                    <h3 className="font-extrabold text-lg text-slate-800 dark:text-zinc-100 pb-4 border-b border-slate-100 dark:border-zinc-900">
                      Receipt Summary
                    </h3>

                    {/* Breakdown calculations */}
                    <div className="py-6 space-y-4 border-b border-slate-100 dark:border-zinc-900 text-sm">
                      <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                        <span>Items Subtotal</span>
                        <span className="font-semibold text-slate-700 dark:text-zinc-200">
                          ${cartTotal.toFixed(2)}
                        </span>
                      </div>
                      
                      <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                        <span>Delivery Fee</span>
                        <span className="font-semibold text-slate-700 dark:text-zinc-200">
                          ${deliveryFee.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex justify-between text-slate-500 dark:text-zinc-400">
                        <span>Estimated Service Tax (10%)</span>
                        <span className="font-semibold text-slate-700 dark:text-zinc-200">
                          ${serviceTax.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Grand Total */}
                    <div className="py-6 flex justify-between items-end gap-4">
                      <div>
                        <span className="text-xs font-bold text-slate-400 dark:text-zinc-500 block uppercase tracking-wider">
                          Grand Total
                        </span>
                        <span className="text-2xl font-black text-orange-600 dark:text-orange-500 leading-none">
                          ${grandTotal.toFixed(2)}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-semibold italic">
                        Includes VAT
                      </span>
                    </div>

                    {/* Checkout launch button */}
                    <Button
                      onClick={handleSimulateCheckout}
                      variant="primary"
                      fullWidth
                      className="py-3 shadow-md shadow-orange-500/10 text-sm"
                    >
                      Simulate Checkout
                    </Button>
                  </div>
                </div>

              </div>
            )}
          </div>
        </main>

        {/* 3. SIMULATED CHECKOUT MODAL OVERLAY */}
        {checkoutSimulated && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="relative overflow-hidden rounded-3xl border border-slate-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 max-w-md w-full p-8 text-center shadow-2xl animate-scale-in">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
              
              {/* Success icon */}
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto text-3xl mb-6">
                🎉
              </div>

              <div className="space-y-3">
                <h3 className="text-2xl font-extrabold text-slate-800 dark:text-white">
                  Order Checkout Simulated!
                </h3>
                <p className="text-sm text-slate-500 dark:text-zinc-400 leading-relaxed">
                  Your food checkout of <span className="font-extrabold text-emerald-600 dark:text-emerald-500">${grandTotal.toFixed(2)}</span> has been simulated successfully!
                </p>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-900/50 text-xs text-slate-500 dark:text-zinc-400 border border-slate-100 dark:border-zinc-900 text-left space-y-2 mt-4">
                  <p className="font-bold text-slate-700 dark:text-zinc-300">Phase 1 Status Details:</p>
                  <p>• Auth token loaded securely from localStorage</p>
                  <p>• Cart items list restored securely across hydration</p>
                  <p>• Simulated routing will link to order history APIs in Phase 2</p>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-100 dark:border-zinc-900">
                <Button
                  onClick={handleDoneCheckout}
                  variant="primary"
                  fullWidth
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-lg shadow-emerald-600/10"
                >
                  Confirm & Clear Basket
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
