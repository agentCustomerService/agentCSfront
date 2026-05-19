'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useOwnerContext } from '@/context/OwnerContext';
import {
  useRestaurantOrders,
  useUpdateOrderStatus
} from '@/hooks/useOwnerQueries';
import { useToast } from '@/context/ToastContext';
import {
  ShoppingBag,
  Search,
  Filter,
  User,
  MapPin,
  Clock,
  Phone,
  CheckCircle,
  Truck,
  XCircle,
  Play,
  Check,
  ChevronRight,
  ArrowRight,
  TrendingUp,
  CreditCard
} from 'lucide-react';
import { OrderStatus } from '@/types';

export default function OrdersManagementPage() {
  const { activeRestaurant, activeRestaurantId, isLoading: isContextLoading } = useOwnerContext();
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Selected Order state
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Queries & Mutations
  const { data: orders = [], isLoading: isOrdersLoading } = useRestaurantOrders(activeRestaurantId || 0);
  const updateStatusMutation = useUpdateOrderStatus(activeRestaurantId || 0);

  // Read URL query parameter for active order details (?id=3001)
  useEffect(() => {
    const paramId = searchParams.get('id');
    if (paramId) {
      const parsed = parseInt(paramId, 10);
      if (!isNaN(parsed)) {
        setSelectedOrderId(parsed);
      }
    }
  }, [searchParams]);

  // Select first order by default once orders loaded
  useEffect(() => {
    if (orders && orders.length > 0 && selectedOrderId === null) {
      setSelectedOrderId(orders[0].id);
    }
  }, [orders, selectedOrderId]);

  const selectedOrder = orders.find(o => o.id === selectedOrderId) || null;

  // Format pricing
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  // Status transitions mapping: defines what status comes next
  const getNextStatusText = (currentStatus: string): { action: string; next: OrderStatus } | null => {
    const status = currentStatus.toLowerCase();
    switch (status) {
      case 'pending':
        return { action: 'Accept Order', next: OrderStatus.Accepted };
      case 'accepted':
        return { action: 'Start Preparing', next: OrderStatus.Preparing };
      case 'preparing':
        return { action: 'Mark as Ready', next: OrderStatus.Ready };
      case 'ready':
        return { action: 'Dispatch Delivery', next: OrderStatus.OutForDelivery };
      case 'outfordelivery':
        return { action: 'Complete Order', next: OrderStatus.Delivered };
      default:
        return null;
    }
  };

  // Handle status update mutation
  const handleUpdateStatus = async (orderId: number, nextStatus: OrderStatus) => {
    try {
      await updateStatusMutation.mutateAsync({ orderId, status: nextStatus });
      showToast({
        type: 'success',
        title: 'Status Updated',
        message: `Order #${orderId} was updated to ${nextStatus}.`
      });
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        message: err.message || 'Could not update order status.'
      });
    }
  };

  // Filter orders in-memory
  const filteredOrders = orders.filter((order) => {
    const matchesSearch = order.id.toString().includes(searchQuery) ||
      order.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some(i => i.menuItemName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === 'All' || order.status.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // Calculate timelines parameters
  const statusesList = [
    { label: 'Pending', status: OrderStatus.Pending },
    { label: 'Accepted', status: OrderStatus.Accepted },
    { label: 'Preparing', status: OrderStatus.Preparing },
    { label: 'Ready', status: OrderStatus.Ready },
    { label: 'In Delivery', status: OrderStatus.OutForDelivery },
    { label: 'Delivered', status: OrderStatus.Delivered }
  ];

  const getStatusIndex = (currentStatus: string) => {
    const status = currentStatus.toLowerCase();
    if (status === 'pending') return 0;
    if (status === 'accepted') return 1;
    if (status === 'preparing') return 2;
    if (status === 'ready') return 3;
    if (status === 'outfordelivery') return 4;
    if (status === 'delivered') return 5;
    return -1; // e.g. cancelled
  };

  if (isContextLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-10 h-10 rounded-full border-3 border-orange-200 border-t-orange-600 animate-spin" />
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Loading Orders Console...</span>
      </div>
    );
  }

  // Handle case if no active restaurant selected
  if (!activeRestaurantId) {
    return (
      <div className="py-16 text-center max-w-md mx-auto space-y-4">
        <ShoppingBag className="w-12 h-12 text-slate-350 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">Select Restaurant First</h3>
        <p className="text-xs text-slate-400">You must register and select an active restaurant space to browse incoming orders.</p>
        <button
          onClick={() => router.push('/owner/restaurants')}
          className="px-4 py-2 bg-orange-600 text-white font-bold text-xs rounded-xl"
        >
          Manage Restaurants
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left animate-fade-in h-[calc(100vh-140px)] flex flex-col overflow-hidden">
      
      {/* 1. WELCOME HEADER */}
      <div className="shrink-0 flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-zinc-900/50">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Orders Hub Console</h1>
          <p className="text-xs text-slate-400 dark:text-zinc-500">Real-time status management, receipt details, and delivery timelines for {activeRestaurant?.name}.</p>
        </div>
      </div>

      {/* 2. ORDERS DASHBOARD SPLIT VIEW CONTAINER */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden min-h-0">
        
        {/* LEFT COLUMN: ORDERS LIST & FILTERS (Lg: col-span-5) */}
        <div className="lg:col-span-5 flex flex-col bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 rounded-3xl overflow-hidden shadow-sm h-full">
          
          {/* Header Search & Select filters */}
          <div className="p-4 border-b border-slate-100 dark:border-zinc-850 space-y-3 shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search Order ID, client email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-orange-500/50 dark:bg-zinc-950/50 dark:border-zinc-800"
              />
            </div>

            {/* Horizontal Filter Tabs */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-hide text-xs">
              {(['All', 'Pending', 'Accepted', 'Preparing', 'Ready', 'Delivered', 'Cancelled'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`
                    px-2.5 py-1 rounded-lg font-bold shrink-0 transition-all select-none border
                    ${
                      statusFilter === status
                        ? 'bg-orange-500 border-orange-500 text-white shadow-sm shadow-orange-500/10'
                        : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }
                  `}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Orders Scroll List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {isOrdersLoading ? (
              [1, 2, 3].map(n => <div key={n} className="h-16 bg-slate-50 dark:bg-zinc-850 rounded-xl animate-pulse" />)
            ) : filteredOrders.length === 0 ? (
              <div className="py-16 text-center text-slate-400 dark:text-zinc-500 text-xs">
                No orders match your filter coordinates.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const isSelected = order.id === selectedOrderId;
                
                return (
                  <button
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`
                      w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-4 select-none
                      ${
                        isSelected
                          ? 'border-orange-500/50 bg-orange-50/15 dark:bg-orange-950/5 ring-1 ring-orange-500/20'
                          : 'border-slate-100 hover:bg-slate-50/50 dark:border-zinc-850 dark:hover:bg-zinc-850/30'
                      }
                    `}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">Order #{order.id}</span>
                        <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-medium">
                          {new Date(order.orderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-450 truncate">{order.customerEmail}</p>
                      <p className="text-[10px] font-bold text-slate-400">
                        {order.items.length} dish{order.items.length > 1 ? 'es' : ''} • {formatPrice(order.totalPrice)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-extrabold uppercase border ${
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
                      <ChevronRight className="w-3.5 h-3.5 text-slate-350" />
                    </div>
                  </button>
                );
              })
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: ACTIVE ORDER DETAILS & TRANSITIONS (Lg: col-span-7) */}
        <div className="lg:col-span-7 bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between h-full">
          
          {selectedOrder ? (
            <>
              {/* Detail Header Workspace */}
              <div className="p-5 border-b border-slate-100 dark:border-zinc-850 flex flex-wrap gap-4 items-center justify-between shrink-0 text-left">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">Active Workspace: #{selectedOrder.id}</h3>
                    <span className="text-[10px] text-slate-450 dark:text-zinc-500 font-bold">
                      Created {new Date(selectedOrder.orderDate).toLocaleDateString()} at {new Date(selectedOrder.orderDate).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-450 dark:text-zinc-550">Manage client billing lines and kitchen status progressions.</p>
                </div>

                {/* Transition Action Buttons */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Cancel Button */}
                  {selectedOrder.status.toLowerCase() !== 'delivered' && selectedOrder.status.toLowerCase() !== 'cancelled' && (
                    <button
                      onClick={() => handleUpdateStatus(selectedOrder.id, OrderStatus.Cancelled)}
                      disabled={updateStatusMutation.isPending}
                      className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold dark:border-rose-900/30 dark:text-rose-400 dark:hover:bg-rose-950/20 transition-colors disabled:opacity-50"
                    >
                      Reject Order
                    </button>
                  )}

                  {/* Advance Step Action Button */}
                  {getNextStatusText(selectedOrder.status) && (
                    <button
                      onClick={() => handleUpdateStatus(selectedOrder.id, getNextStatusText(selectedOrder.status)!.next)}
                      disabled={updateStatusMutation.isPending}
                      className="flex items-center gap-1 px-4 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md shadow-orange-600/10 transition-colors disabled:opacity-50 scale-100 hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <span>{getNextStatusText(selectedOrder.status)!.action}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable Workspace content */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* 1. VISUAL PROGRESS TIMELINE (If not cancelled) */}
                {selectedOrder.status.toLowerCase() !== 'cancelled' ? (
                  <div className="bg-slate-50/50 dark:bg-zinc-950/20 border border-slate-100 dark:border-zinc-850 p-4 rounded-3xl space-y-3">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Order Processing Timeline</span>
                    </h4>

                    {/* Progress Bar Dots */}
                    <div className="flex items-center justify-between relative pt-3 pb-2 text-[10px] font-bold">
                      {/* Grey background horizontal track */}
                      <div className="absolute top-[21px] left-5 right-5 h-[2px] bg-slate-200 dark:bg-zinc-800 -z-0" />
                      {/* Active orange horizontal track */}
                      <div
                        className="absolute top-[21px] left-5 h-[2px] bg-orange-500 -z-0 transition-all duration-300"
                        style={{
                          width: `${Math.max(0, Math.min(100, (getStatusIndex(selectedOrder.status) / 5) * 90))}%`
                        }}
                      />

                      {statusesList.map((step, index) => {
                        const isCurrentActive = getStatusIndex(selectedOrder.status) === index;
                        const isPassed = getStatusIndex(selectedOrder.status) >= index;
                        return (
                          <div key={step.label} className="flex flex-col items-center gap-1.5 relative z-10 shrink-0 select-none">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold transition-all border ${
                              isCurrentActive
                                ? 'bg-orange-600 border-orange-500 text-white shadow-md ring-4 ring-orange-500/20 scale-110'
                                : isPassed
                                ? 'bg-orange-500 border-orange-500 text-white'
                                : 'bg-white border-slate-200 text-slate-400 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-655'
                            }`}>
                              {isPassed && !isCurrentActive ? '✓' : index + 1}
                            </div>
                            <span className={isCurrentActive ? 'text-orange-600 dark:text-orange-400' : 'text-slate-400 dark:text-zinc-550'}>{step.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="bg-rose-500/10 border border-rose-500/20 p-4 rounded-3xl flex items-center gap-3">
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    <div>
                      <h4 className="text-xs font-bold text-rose-800 dark:text-rose-400">Order Cancelled / Rejected</h4>
                      <p className="text-[10px] text-rose-600/70 dark:text-rose-400/70 mt-0.5">This transaction has been terminated. The client will be refunded immediately.</p>
                    </div>
                  </div>
                )}

                {/* 2. CUSTOMER COORDINATES & DISPATCH DETAILS CARD */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Customer Card */}
                  <div className="border border-slate-100 dark:border-zinc-850 p-4 rounded-3xl text-left space-y-3">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-405 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-350" />
                      <span>Customer Details</span>
                    </h4>
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-slate-800 dark:text-zinc-200">Email Reference</p>
                      <p className="text-slate-500 dark:text-zinc-400 truncate font-semibold">{selectedOrder.customerEmail}</p>
                    </div>
                  </div>

                  {/* Dispatch Card */}
                  <div className="border border-slate-100 dark:border-zinc-850 p-4 rounded-3xl text-left space-y-3">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-405 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-350" />
                      <span>Delivery Dispatch Coordinate</span>
                    </h4>
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-slate-800 dark:text-zinc-200">Address Location</p>
                      <p className="text-slate-500 dark:text-zinc-400 truncate font-semibold">{selectedOrder.deliveryAddress || 'Selected Pick-up in venue'}</p>
                    </div>
                  </div>

                </div>

                {/* 3. ITEMIZATION DISH LIST */}
                <div className="border border-slate-100 dark:border-zinc-850 rounded-3xl overflow-hidden">
                  <div className="p-4 border-b border-slate-100 dark:border-zinc-850 bg-slate-50/50 dark:bg-zinc-950/20 text-left">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-405">Itemized Dish Summary</h4>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-zinc-850">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                        <div className="space-y-0.5 text-left">
                          <p className="font-bold text-slate-800 dark:text-zinc-200">{item.menuItemName}</p>
                          <p className="text-[10px] text-slate-400 font-semibold">Qty: {item.quantity} • {formatPrice(item.unitPrice)} each</p>
                        </div>
                        <span className="font-extrabold text-slate-800 dark:text-zinc-200">{formatPrice(item.unitPrice * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Billing Breakdown Footer */}
                  <div className="p-4 border-t border-slate-100 dark:border-zinc-850 bg-slate-50/50 dark:bg-zinc-950/20 space-y-1.5 text-xs text-right">
                    <div className="flex justify-between text-slate-400">
                      <span>Subtotal Dish Lines</span>
                      <span className="font-bold text-slate-600 dark:text-zinc-300">{formatPrice(selectedOrder.totalPrice * 0.9)}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Service Logistics Fee</span>
                      <span className="font-bold text-slate-600 dark:text-zinc-300">{formatPrice(selectedOrder.totalPrice * 0.1)}</span>
                    </div>
                    <div className="flex justify-between font-extrabold text-slate-900 dark:text-white pt-2 border-t border-slate-150 dark:border-zinc-800 text-sm">
                      <span>Grand Total Billing</span>
                      <span className="text-orange-600 dark:text-orange-400">{formatPrice(selectedOrder.totalPrice)}</span>
                    </div>
                  </div>

                </div>

              </div>
            </>
          ) : (
            <div className="py-32 text-center text-slate-400 dark:text-zinc-500 text-xs space-y-2">
              <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
              <p>Select order from Left Panel to load workspace details.</p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
