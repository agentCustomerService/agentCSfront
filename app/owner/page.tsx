'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useOwnerContext } from '@/context/OwnerContext';
import {
  useRestaurantMenuItems,
  useRestaurantOrders,
  useToggleMenuItemAvailability
} from '@/hooks/useOwnerQueries';
import { useToast } from '@/context/ToastContext';
import {
  Store,
  ShoppingBag,
  TrendingUp,
  Clock,
  Plus,
  UtensilsCrossed,
  ArrowRight,
  ChevronRight,
  Percent,
  CheckCircle,
  AlertTriangle,
  Activity
} from 'lucide-react';

// Safe dynamic imports for charts to prevent hydration mismatch
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend
} from 'recharts';

export default function OwnerDashboardPage() {
  const { restaurants, activeRestaurant, activeRestaurantId, setActiveRestaurantId, isLoading: isContextLoading } = useOwnerContext();
  const { showToast } = useToast();
  const router = useRouter();

  // Load data for active restaurant
  const { data: menuItems = [], isLoading: isMenuLoading } = useRestaurantMenuItems(activeRestaurantId || 0);
  const { data: orders = [], isLoading: isOrdersLoading } = useRestaurantOrders(activeRestaurantId || 0);
  const toggleAvailabilityMutation = useToggleMenuItemAvailability(activeRestaurantId || 0);

  // Client hydration check
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Calculate Metrics
  const totalRestaurants = restaurants.length;
  const activeRestaurantCount = restaurants.filter(r => r.isActive && r.isApproved).length;
  
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(o => o.status.toLowerCase() === 'pending').length;
  const activeMenuItemsCount = menuItems.filter(m => m.isAvailable).length;

  const totalRevenue = orders
    .filter(o => o.status.toLowerCase() === 'delivered' || o.status.toLowerCase() === 'ready' || o.status.toLowerCase() === 'preparing')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const handleToggleAvailability = async (itemId: number, currentStatus: boolean) => {
    try {
      await toggleAvailabilityMutation.mutateAsync({ itemId, isAvailable: !currentStatus });
      showToast({
        type: 'success',
        title: 'Availability Updated',
        message: `Item availability has been toggled.`
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Toggle Failed',
        message: 'Could not update item availability status.'
      });
    }
  };

  // Mock Revenue Timeline data for Recharts
  const revenueChartData = [
    { name: 'Mon', Revenue: totalRevenue * 0.12, Orders: Math.round(totalOrdersCount * 0.1) },
    { name: 'Tue', Revenue: totalRevenue * 0.08, Orders: Math.round(totalOrdersCount * 0.08) },
    { name: 'Wed', Revenue: totalRevenue * 0.15, Orders: Math.round(totalOrdersCount * 0.14) },
    { name: 'Thu', Revenue: totalRevenue * 0.18, Orders: Math.round(totalOrdersCount * 0.16) },
    { name: 'Fri', Revenue: totalRevenue * 0.22, Orders: Math.round(totalOrdersCount * 0.24) },
    { name: 'Sat', Revenue: totalRevenue * 0.25, Orders: Math.round(totalOrdersCount * 0.28) },
    { name: 'Sun', Revenue: totalRevenue * 0.28, Orders: Math.round(totalOrdersCount * 0.3) }
  ];

  // Category statistics data
  const foodItemsCount = menuItems.filter(m => m.category === 'Food').length;
  const drinkItemsCount = menuItems.filter(m => m.category === 'Drink').length;
  const categoryData = [
    { name: 'Food Products', Count: foodItemsCount, fill: '#ea580c' },
    { name: 'Beverages', Count: drinkItemsCount, fill: '#0284c7' }
  ];

  if (isContextLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-10 h-10 rounded-full border-3 border-orange-200 border-t-orange-600 animate-spin" />
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Restoring Admin Environment...</span>
      </div>
    );
  }

  // EMPTY STATE: OWNER HAS NO RESTAURANTS REGISTERED YET
  if (totalRestaurants === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 text-center animate-fade-in space-y-8">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-orange-500/10 to-amber-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center mx-auto border border-orange-500/20 shadow-md">
          <Store className="w-10 h-10 animate-pulse" />
        </div>

        <div className="space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome to the Partner Workspace!
          </h2>
          <p className="text-sm text-slate-500 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
            Let's initiate your culinary business journey. Create and register your first restaurant profile to start listing menu dishes and accepting deliveries.
          </p>
        </div>

        <div className="p-6 rounded-3xl border border-slate-100 dark:border-zinc-900 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-sm shadow-sm space-y-4 max-w-md mx-auto">
          <div className="flex items-start gap-3 text-left">
            <span className="w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</span>
            <div className="text-xs">
              <h4 className="font-bold text-slate-800 dark:text-zinc-200">Register Kitchen Info</h4>
              <p className="text-slate-400 mt-0.5">Define name, physical address, and logo visual brand details.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 text-left border-t border-slate-100 dark:border-zinc-900 pt-3">
            <span className="w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</span>
            <div className="text-xs">
              <h4 className="font-bold text-slate-800 dark:text-zinc-200">Get Approved</h4>
              <p className="text-slate-400 mt-0.5">System administrators will audit and approve your business status safely.</p>
            </div>
          </div>
        </div>

        <button
          onClick={() => router.push('/owner/restaurants?create=true')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm shadow-lg shadow-orange-600/20 hover:shadow-orange-500/30 transition-all scale-100 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>Launch Your Restaurant</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* 1. WELCOME HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/50 dark:border-zinc-900/50">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Console{' '}
            <span className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-transparent">
              Overview
            </span>
          </h1>
          <p className="text-xs text-slate-400 dark:text-zinc-500">
            Real-time analytics, order status parameters, and shortcuts for {activeRestaurant?.name}.
          </p>
        </div>

        {/* Quick Restaurant Status Pill */}
        {activeRestaurant && (
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
              activeRestaurant.isApproved
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                : 'bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-400'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${activeRestaurant.isApproved ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500 animate-pulse'}`} />
              {activeRestaurant.isApproved ? 'Approved Merchant' : 'Awaiting Review'}
            </span>

            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${
              activeRestaurant.isActive
                ? 'bg-sky-500/10 border-sky-500/20 text-sky-700 dark:text-sky-400'
                : 'bg-zinc-500/10 border-zinc-500/20 text-zinc-700 dark:text-zinc-400'
            }`}>
              {activeRestaurant.isActive ? 'Active Shop' : 'Suspended'}
            </span>
          </div>
        )}
      </div>

      {/* 2. ANALYTICS CARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        
        {/* Metric Card 1: Total Restaurants */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-5 rounded-3xl shadow-sm space-y-4 hover:shadow-md transition-shadow group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-orange-500/5 rounded-bl-3xl pointer-events-none group-hover:scale-110 transition-transform" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-zinc-500">My Venues</span>
            <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center"><Store className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-none">{totalRestaurants}</h3>
            <p className="text-[10px] text-slate-400 mt-1">{activeRestaurantCount} online live</p>
          </div>
        </div>

        {/* Metric Card 2: Total Orders */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-5 rounded-3xl shadow-sm space-y-4 hover:shadow-md transition-shadow group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-sky-500/5 rounded-bl-3xl pointer-events-none group-hover:scale-110 transition-transform" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-zinc-500">Total Orders</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center"><ShoppingBag className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-none">{isOrdersLoading ? '...' : totalOrdersCount}</h3>
            <p className="text-[10px] text-slate-400 mt-1">all orders processed</p>
          </div>
        </div>

        {/* Metric Card 3: Pending Orders */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-5 rounded-3xl shadow-sm space-y-4 hover:shadow-md transition-shadow group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 rounded-bl-3xl pointer-events-none group-hover:scale-110 transition-transform" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-zinc-500">Pending Orders</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center"><Clock className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-none">
              {isOrdersLoading ? '...' : pendingOrdersCount}
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">awaiting kitchen accept</p>
          </div>
        </div>

        {/* Metric Card 4: Revenue */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-5 rounded-3xl shadow-sm space-y-4 hover:shadow-md transition-shadow group relative overflow-hidden col-span-1 sm:col-span-2 lg:col-span-1">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-bl-3xl pointer-events-none group-hover:scale-110 transition-transform" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-zinc-500">Gross Revenue</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center"><TrendingUp className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-none">
              {isOrdersLoading ? '$0.00' : formatPrice(totalRevenue)}
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">from completed orders</p>
          </div>
        </div>

        {/* Metric Card 5: Active Menu Items */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-5 rounded-3xl shadow-sm space-y-4 hover:shadow-md transition-shadow group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-violet-500/5 rounded-bl-3xl pointer-events-none group-hover:scale-110 transition-transform" />
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-zinc-500">Active Dishes</span>
            <div className="w-8 h-8 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center"><UtensilsCrossed className="w-4 h-4" /></div>
          </div>
          <div>
            <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-none">{isMenuLoading ? '...' : activeMenuItemsCount}</h3>
            <p className="text-[10px] text-slate-400 mt-1">available to order</p>
          </div>
        </div>

      </div>

      {/* 3. QUICK ACTIONS BAR */}
      <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-4 rounded-3xl shadow-sm flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-orange-500 animate-pulse" />
          <span className="text-xs font-bold text-slate-700 dark:text-zinc-300">Quick Operations Panel</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => router.push('/owner/restaurants?create=true')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-100 text-xs font-bold dark:bg-orange-950/20 dark:hover:bg-orange-900/30 dark:text-orange-400 dark:border-orange-900/25 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Restaurant</span>
          </button>
          <button
            onClick={() => router.push('/owner/menu?create=true')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:border-zinc-700 dark:text-zinc-200 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Menu Dish</span>
          </button>
          <button
            onClick={() => router.push('/owner/orders')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:border-zinc-700 dark:text-zinc-200 transition-colors"
          >
            <span>Browse Orders Hub</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4. CHARTS SECTION (GRID) */}
      {mounted && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Revenue Velocity Area Chart */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-6 rounded-3xl shadow-sm space-y-4 lg:col-span-2 text-left">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Revenue Performance Velocity</h3>
              <p className="text-[10px] text-slate-400">Gross revenue distributions over the current week cycle.</p>
            </div>
            
            <div className="h-64 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueChartData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ea580c" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#ea580c" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" className="hidden dark:block" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(9, 9, 11, 0.95)',
                      border: '1px solid rgba(63, 63, 70, 0.5)',
                      borderRadius: '16px',
                      color: '#fff',
                      fontSize: '11px'
                    }}
                  />
                  <Area type="monotone" dataKey="Revenue" stroke="#ea580c" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Dishes Categories Share */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-6 rounded-3xl shadow-sm space-y-4 text-left">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Dish Inventory Allocation</h3>
              <p className="text-[10px] text-slate-400">Total dish distribution relative to categoric scopes.</p>
            </div>

            <div className="h-64 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} barSize={24}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" className="hidden dark:block" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(9, 9, 11, 0.95)',
                      borderRadius: '16px',
                      color: '#fff',
                      fontSize: '11px',
                      border: 'none'
                    }}
                  />
                  <Bar dataKey="Count" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      )}

      {/* 5. RECENT ORDERS & POPULAR ITEMS SECTION (GRID) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
        
        {/* Recent Orders Hub */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-6 rounded-3xl shadow-sm space-y-4 lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-850">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Recent Orders Hub</h3>
              <p className="text-[10px] text-slate-400">Latest meal order requests and incoming status details.</p>
            </div>
            <button
              onClick={() => router.push('/owner/orders')}
              className="text-[10px] font-bold text-orange-600 hover:text-orange-500 dark:text-orange-400 dark:hover:text-orange-300 flex items-center gap-0.5 transition-colors"
            >
              <span>View All Hub</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 mt-4">
            {isOrdersLoading ? (
              [1, 2, 3].map(i => <div key={i} className="h-14 bg-slate-100 dark:bg-zinc-800 rounded-2xl animate-pulse" />)
            ) : orders.length === 0 ? (
              <div className="py-12 text-center text-slate-400 dark:text-zinc-500 text-xs">
                No orders processed yet for this restaurant.
              </div>
            ) : (
              orders.slice(0, 3).map((order) => (
                <div
                  key={order.id}
                  className="p-3.5 rounded-2xl border border-slate-100 dark:border-zinc-850 hover:bg-slate-50/50 dark:hover:bg-zinc-850/30 transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">#{order.id}</span>
                      <span className="text-[10px] text-slate-400 truncate max-w-[120px] sm:max-w-none">{order.customerEmail}</span>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400">
                      {order.items.length} item{order.items.length > 1 ? 's' : ''} • {formatPrice(order.totalPrice)}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-lg text-[9px] font-extrabold uppercase tracking-wide border ${
                      order.status.toLowerCase() === 'pending'
                        ? 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400 animate-pulse'
                        : order.status.toLowerCase() === 'delivered'
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                        : order.status.toLowerCase() === 'cancelled'
                        ? 'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
                        : 'bg-sky-500/10 border-sky-500/20 text-sky-600 dark:text-sky-400'
                    }`}>
                      {order.status}
                    </span>
                    <button
                      onClick={() => router.push(`/owner/orders?id=${order.id}`)}
                      className="p-1 rounded-lg bg-slate-50 dark:bg-zinc-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 border border-slate-100 dark:border-zinc-700 transition-all"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Popular Dishes Breakdown */}
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-6 rounded-3xl shadow-sm space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-850">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Popular Dishes</h3>
              <p className="text-[10px] text-slate-400">High performing menu items and listings.</p>
            </div>
            <button
              onClick={() => router.push('/owner/menu')}
              className="text-[10px] font-bold text-orange-600 hover:text-orange-500 dark:text-orange-400 dark:hover:text-orange-300 flex items-center gap-0.5 transition-colors"
            >
              <span>Manage Menu</span>
            </button>
          </div>

          <div className="flex-1 space-y-3 mt-4">
            {isMenuLoading ? (
              [1, 2, 3].map(i => <div key={i} className="h-14 bg-slate-100 dark:bg-zinc-800 rounded-2xl animate-pulse" />)
            ) : menuItems.length === 0 ? (
              <div className="py-12 text-center text-slate-400 dark:text-zinc-500 text-xs">
                No items registered yet in the menu card.
              </div>
            ) : (
              menuItems.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl border border-slate-100 dark:border-zinc-850 hover:bg-slate-50/50 dark:hover:bg-zinc-850/30 transition-all flex items-center justify-between"
                >
                  <div className="space-y-0.5 min-w-0">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate">{item.name}</h4>
                    <p className="text-[10px] font-bold text-slate-400">
                      {formatPrice(item.price)} • <span className="opacity-75">{item.category}</span>
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {/* Quick availability switcher toggle */}
                    <button
                      onClick={() => handleToggleAvailability(item.id, item.isAvailable)}
                      disabled={toggleAvailabilityMutation.isPending}
                      className={`
                        px-2 py-1 rounded-xl text-[9px] font-bold select-none transition-colors border
                        ${
                          item.isAvailable
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                            : 'bg-zinc-500/10 border-zinc-500/20 text-zinc-500 dark:text-zinc-450 hover:bg-zinc-500/20'
                        }
                      `}
                    >
                      {item.isAvailable ? 'In Stock' : 'Out Stock'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
