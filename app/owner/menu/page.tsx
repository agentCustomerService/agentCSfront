'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useOwnerContext } from '@/context/OwnerContext';
import {
  useRestaurantMenuItems,
  useCreateMenuItem,
  useUpdateMenuItem,
  useDeleteMenuItem,
  useToggleMenuItemAvailability
} from '@/hooks/useOwnerQueries';
import { useToast } from '@/context/ToastContext';
import {
  UtensilsCrossed,
  Plus,
  Edit2,
  Trash2,
  ChevronLeft,
  Search,
  Filter,
  AlertTriangle,
  HelpCircle,
  Eye,
  Info
} from 'lucide-react';
import { MenuItemCategory } from '@/types';

// Zod Validation Schema for Menu Item
const menuItemSchema = z.object({
  name: z.string().min(3, 'Dish name must be at least 3 characters long'),
  description: z.string().optional().or(z.literal('')),
  category: z.string().min(1, 'Category is required'),
  price: z.coerce.number().positive('Price must be a positive number'),
  isAvailable: z.boolean().default(true)
});

type MenuItemFormValues = z.infer<typeof menuItemSchema>;

export default function MenuManagementPage() {
  const { activeRestaurant, activeRestaurantId, isLoading: isContextLoading } = useOwnerContext();
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Component views: 'list' | 'create' | 'edit'
  const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);

  // Filters and searches
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Food' | 'Drink'>('All');

  // Deletion Modal Trigger
  const [deleteItemId, setDeleteItemId] = useState<number | null>(null);

  // Queries & Mutations
  const { data: menuItems = [], isLoading: isMenuLoading } = useRestaurantMenuItems(activeRestaurantId || 0);
  const createMutation = useCreateMenuItem(activeRestaurantId || 0);
  const updateMutation = useUpdateMenuItem(activeRestaurantId || 0, selectedItemId || 0);
  const deleteMutation = useDeleteMenuItem(activeRestaurantId || 0);
  const toggleMutation = useToggleMenuItemAvailability(activeRestaurantId || 0);

  // Form Hook
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<MenuItemFormValues>({
    resolver: zodResolver(menuItemSchema) as any,
    defaultValues: {
      isAvailable: true
    }
  });

  // Load query params (e.g. ?create=true from dashboard shortcut)
  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      setView('create');
      reset({ name: '', description: '', category: 'Food', price: 9.99, isAvailable: true });
    }
  }, [searchParams, reset]);

  const selectedItem = menuItems.find(m => m.id === selectedItemId) || null;

  // Form Submission
  const handleCreateSubmit = async (data: MenuItemFormValues) => {
    if (!activeRestaurantId) return;
    try {
      // Map category enum value safely
      const categoryMapped = data.category === '2' || data.category === 'Drink' ? MenuItemCategory.Drink : MenuItemCategory.Food;
      await createMutation.mutateAsync({
        ...data,
        category: categoryMapped
      });
      showToast({
        type: 'success',
        title: 'Item Created',
        message: `${data.name} has been added to your menu card successfully.`
      });
      setView('list');
      reset();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Dish Creation Failed',
        message: err.message || 'Could not register menu item.'
      });
    }
  };

  const handleUpdateSubmit = async (data: MenuItemFormValues) => {
    if (!selectedItemId || !activeRestaurantId) return;
    try {
      const categoryMapped = data.category === '2' || data.category === 'Drink' ? MenuItemCategory.Drink : MenuItemCategory.Food;
      await updateMutation.mutateAsync({
        ...data,
        category: categoryMapped
      });
      showToast({
        type: 'success',
        title: 'Dish Updated',
        message: 'Menu item details modified successfully.'
      });
      setView('list');
      reset();
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Modification Failed',
        message: err.message || 'Could not save menu item updates.'
      });
    }
  };

  const handleDeleteItem = async () => {
    if (!deleteItemId) return;
    try {
      await deleteMutation.mutateAsync(deleteItemId);
      showToast({
        type: 'success',
        title: 'Dish Deleted',
        message: 'The item was deleted from your restaurant menu successfully.'
      });
      setDeleteItemId(null);
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Delete Failed',
        message: err.message || 'Could not delete item.'
      });
    }
  };

  const handleToggleAvailability = async (itemId: number, currentAvailable: boolean) => {
    try {
      await toggleMutation.mutateAsync({ itemId, isAvailable: !currentAvailable });
      showToast({
        type: 'success',
        title: 'Availability Saved',
        message: `Dish availability state successfully updated.`
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Operation Failed',
        message: 'Could not toggle availability.'
      });
    }
  };

  const openEdit = (item: any) => {
    setSelectedItemId(item.id);
    reset({
      name: item.name,
      description: item.description || '',
      category: item.category === 'Drink' || item.category === 2 ? 'Drink' : 'Food',
      price: item.price,
      isAvailable: item.isAvailable
    });
    setView('edit');
  };

  // Format currencies
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  // Filters & searches inside memory
  const filteredItems = menuItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  if (isContextLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-10 h-10 rounded-full border-3 border-orange-200 border-t-orange-600 animate-spin" />
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Syncing dish catalog...</span>
      </div>
    );
  }

  // Handle case if no active restaurant selected (e.g. they need to create one first)
  if (!activeRestaurantId) {
    return (
      <div className="py-16 text-center max-w-md mx-auto space-y-4">
        <UtensilsCrossed className="w-12 h-12 text-slate-350 mx-auto" />
        <h3 className="text-lg font-bold text-slate-800">Select Restaurant First</h3>
        <p className="text-xs text-slate-400">You must register and select an active restaurant space before listing menu items.</p>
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
    <div className="space-y-6 text-left relative">
      
      {/* 1. SECTION BAR */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-zinc-900/50">
        <div>
          {view === 'list' ? (
            <>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Menu Card Management</h1>
              <p className="text-xs text-slate-400 dark:text-zinc-500">Configure restaurant dishes, pricing, categoric parameters, and instant availability swaps for {activeRestaurant?.name}.</p>
            </>
          ) : (
            <button
              onClick={() => setView('list')}
              className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Dish Catalog</span>
            </button>
          )}
        </div>

        {view === 'list' && (
          <button
            onClick={() => {
              setView('create');
              reset({ name: '', description: '', category: 'Food', price: 9.99, isAvailable: true });
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-lg shadow-orange-600/20 hover:shadow-orange-500/30 transition-all scale-100 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Menu Item</span>
          </button>
        )}
      </div>

      {/* 2. LIST VIEW SECTION */}
      {view === 'list' && (
        <div className="space-y-6">
          
          {/* SEARCH & FILTERS BAR */}
          <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-4 rounded-3xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Search input */}
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-350" />
              <input
                type="text"
                placeholder="Search dish name, details..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs focus:outline-none focus:ring-1 focus:ring-orange-500/50 dark:bg-zinc-950/50 dark:border-zinc-800"
              />
            </div>

            {/* Quick tabs filters */}
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-zinc-800 p-1 rounded-2xl shrink-0">
              {(['All', 'Food', 'Drink'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`
                    px-3 py-1.5 rounded-xl text-xs font-bold transition-all select-none
                    ${
                      categoryFilter === cat
                        ? 'bg-white text-slate-800 shadow-sm dark:bg-zinc-900 dark:text-white'
                        : 'text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200'
                    }
                  `}
                >
                  {cat === 'All' ? 'All Dishes' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* DISHES LIST GRID */}
          {isMenuLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(n => (
                <div key={n} className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-slate-100 animate-pulse h-48 space-y-4">
                  <div className="h-4 bg-slate-200 dark:bg-zinc-850 rounded w-2/3" />
                  <div className="h-3 bg-slate-200 dark:bg-zinc-850 rounded w-full" />
                  <div className="h-3 bg-slate-200 dark:bg-zinc-850 rounded w-5/6" />
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-16 text-center rounded-3xl border border-dashed border-slate-200 dark:border-zinc-800 bg-white/20 dark:bg-zinc-950/20 p-8 space-y-4">
              <UtensilsCrossed className="w-12 h-12 text-slate-350 mx-auto" />
              <h3 className="text-lg font-bold text-slate-800 dark:text-zinc-200">No Dishes Registered</h3>
              <p className="text-xs text-slate-400 dark:text-zinc-500 max-w-sm mx-auto">This restaurant does not contain any dishes in the menu yet. Click "Add Menu Item" above to registers dishes.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-6 rounded-3xl shadow-sm flex flex-col justify-between space-y-5 hover:shadow-md transition-shadow relative overflow-hidden group"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5 min-w-0 pr-4">
                        <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white truncate">{item.name}</h3>
                        <p className="text-[10px] text-slate-450 font-bold">ID: #{item.id}</p>
                      </div>
                      <span className="text-sm font-extrabold text-orange-600 dark:text-orange-400 shrink-0">{formatPrice(item.price)}</span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">{item.description || 'No description listed.'}</p>
                  </div>

                  <div className="border-t border-slate-100 dark:border-zinc-850 pt-4 flex items-center justify-between gap-4">
                    {/* Category Badge & Availability switch */}
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-extrabold uppercase border ${
                        item.category === 'Food'
                          ? 'bg-orange-500/10 border-orange-500/20 text-orange-600 dark:text-orange-400'
                          : 'bg-sky-500/10 border-sky-500/20 text-sky-600 dark:text-sky-400'
                      }`}>
                        {item.category}
                      </span>
                      
                      <button
                        onClick={() => handleToggleAvailability(item.id, item.isAvailable)}
                        className={`
                          px-2 py-0.5 rounded-lg text-[9px] font-extrabold uppercase border select-none transition-colors
                          ${
                            item.isAvailable
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20'
                              : 'bg-zinc-500/10 border-zinc-500/20 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-500/20'
                          }
                        `}
                      >
                        {item.isAvailable ? 'In Stock' : 'Out Stock'}
                      </button>
                    </div>

                    {/* Operational Buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEdit(item)}
                        className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800 text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white border border-slate-150 dark:border-zinc-700 transition-colors"
                        title="Edit Item"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteItemId(item.id)}
                        className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800 text-slate-500 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-450 border border-slate-150 dark:border-zinc-700 hover:border-rose-500/20 dark:hover:border-rose-900/20 transition-colors"
                        title="Delete Item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      )}

      {/* 3. CREATE MENU ITEM VIEW */}
      {view === 'create' && (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-6 rounded-3xl max-w-xl mx-auto shadow-sm text-left animate-fade-in">
          <div className="pb-4 border-b border-slate-100 dark:border-zinc-850 mb-6">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">Add New Dish</h2>
            <p className="text-xs text-slate-400 mt-1">Register a new meal dish parameter to list on the client platforms.</p>
          </div>

          <form onSubmit={handleSubmit(handleCreateSubmit)} className="space-y-5">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Dish Title *</label>
              <input
                type="text"
                {...register('name')}
                placeholder="e.g. Truffle Wagyu Burger"
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.name ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.name && <p className="text-[10px] font-bold text-rose-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Dish Description</label>
              <textarea
                rows={3}
                {...register('description')}
                placeholder="List ingredients, weight, size specs, allergens details..."
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.description ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.description && <p className="text-[10px] font-bold text-rose-500">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Categoric Scope *</label>
                <select
                  {...register('category')}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none"
                >
                  <option value="Food">Food / Meals</option>
                  <option value="Drink">Drinks / Beverages</option>
                </select>
                {errors.category && <p className="text-[10px] font-bold text-rose-500">{errors.category.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Unit Price ($USD) *</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('price')}
                  placeholder="e.g. 14.50"
                  className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.price ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
                />
                {errors.price && <p className="text-[10px] font-bold text-rose-500">{errors.price.message}</p>}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-zinc-850 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setView('list')}
                className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 text-slate-650 hover:bg-slate-50 dark:text-zinc-400 dark:hover:bg-zinc-850 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || createMutation.isPending}
                className="px-5 py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md shadow-orange-600/20 transition-all disabled:opacity-50"
              >
                {isSubmitting || createMutation.isPending ? 'Registering...' : 'Register Menu Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. EDIT MENU ITEM VIEW */}
      {view === 'edit' && (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-6 rounded-3xl max-w-xl mx-auto shadow-sm text-left animate-fade-in">
          <div className="pb-4 border-b border-slate-100 dark:border-zinc-850 mb-6">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">Modify Dish Profile</h2>
            <p className="text-xs text-slate-400 mt-1">Update price details, titles, descriptions of {selectedItem?.name}.</p>
          </div>

          <form onSubmit={handleSubmit(handleUpdateSubmit)} className="space-y-5">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Dish Title *</label>
              <input
                type="text"
                {...register('name')}
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.name ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.name && <p className="text-[10px] font-bold text-rose-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Dish Description</label>
              <textarea
                rows={3}
                {...register('description')}
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.description ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.description && <p className="text-[10px] font-bold text-rose-500">{errors.description.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Categoric Scope *</label>
                <select
                  {...register('category')}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none"
                >
                  <option value="Food">Food / Meals</option>
                  <option value="Drink">Drinks / Beverages</option>
                </select>
                {errors.category && <p className="text-[10px] font-bold text-rose-500">{errors.category.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Unit Price ($USD) *</label>
                <input
                  type="number"
                  step="0.01"
                  {...register('price')}
                  className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.price ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
                />
                {errors.price && <p className="text-[10px] font-bold text-rose-500">{errors.price.message}</p>}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-zinc-850 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setView('list')}
                className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-zinc-800 text-slate-650 hover:bg-slate-50 dark:text-zinc-400 dark:hover:bg-zinc-850 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || updateMutation.isPending}
                className="px-5 py-2.5 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md shadow-orange-600/20 transition-all disabled:opacity-50"
              >
                {isSubmitting || updateMutation.isPending ? 'Saving...' : 'Save Dish Updates'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. DELETE CONFIRMATION MODAL (GLASSMORPHISM POPUP) */}
      {deleteItemId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          {/* Overlay backdrop */}
          <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setDeleteItemId(null)} />
          
          <div className="relative bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 max-w-sm w-full p-6 rounded-3xl shadow-2xl z-50 text-left space-y-4 animate-scale-in">
            <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">Confirm Menu Dish Deletion</h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">Are you absolutely sure you want to delete this menu dish? This action will immediately eradicate it from partner platforms and cannot be undone.</p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setDeleteItemId(null)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 text-slate-650 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-850 text-xs font-bold text-center transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteItem}
                disabled={deleteMutation.isPending}
                className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs text-center shadow-md shadow-rose-600/10 transition-colors disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
