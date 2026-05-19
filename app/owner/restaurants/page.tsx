'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useOwnerContext } from '@/context/OwnerContext';
import {
  useCreateRestaurant,
  useUpdateRestaurant
} from '@/hooks/useOwnerQueries';
import { useToast } from '@/context/ToastContext';
import {
  Store,
  Plus,
  Edit2,
  Trash2,
  Phone,
  MapPin,
  Check,
  ChevronLeft,
  Calendar,
  AlertCircle,
  Eye,
  Activity
} from 'lucide-react';

// Zod Validation Schema for Restaurant
const restaurantSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters long'),
  description: z.string().min(10, 'Description must be at least 10 characters long').optional().or(z.literal('')),
  address: z.string().min(5, 'Physical address must be at least 5 characters long'),
  phoneNumber: z.string().min(8, 'Phone number must be at least 8 digits').optional().or(z.literal(''))
});

type RestaurantFormValues = z.infer<typeof restaurantSchema>;

export default function RestaurantsManagementPage() {
  const { restaurants, activeRestaurantId, setActiveRestaurantId, isLoading } = useOwnerContext();
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();

  // Route Views: 'list' | 'create' | 'edit' | 'detail'
  const [view, setView] = useState<'list' | 'create' | 'edit' | 'detail'>('list');
  const [selectedRestId, setSelectedRestId] = useState<number | null>(null);

  // Queries & Mutations
  const createMutation = useCreateRestaurant();
  const updateMutation = useUpdateRestaurant(selectedRestId || 0);

  // Forms Hook
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<RestaurantFormValues>({
    resolver: zodResolver(restaurantSchema)
  });

  // Watch query params (e.g. ?create=true from dashboard)
  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      setView('create');
      reset({ name: '', description: '', address: '', phoneNumber: '' });
    }
  }, [searchParams, reset]);

  const selectedRest = restaurants.find(r => r.id === selectedRestId) || null;

  // Handle Form Submit for Create
  const handleCreateSubmit = async (data: RestaurantFormValues) => {
    try {
      const res = await createMutation.mutateAsync(data);
      if (res.success) {
        showToast({
          type: 'success',
          title: 'Restaurant Registered',
          message: 'Your kitchen profile is successfully submitted for approval!'
        });
        setView('list');
        reset();
      }
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Registration Failed',
        message: err.message || 'Could not register restaurant.'
      });
    }
  };

  // Handle Form Submit for Update
  const handleUpdateSubmit = async (data: RestaurantFormValues) => {
    if (!selectedRestId) return;
    try {
      const res = await updateMutation.mutateAsync(data);
      if (res.success) {
        showToast({
          type: 'success',
          title: 'Profile Updated',
          message: 'Restaurant information was updated successfully.'
        });
        setView('list');
        reset();
      }
    } catch (err: any) {
      showToast({
        type: 'error',
        title: 'Update Failed',
        message: err.message || 'Could not update restaurant profile.'
      });
    }
  };

  // Toggle Active/Inactive state
  const handleToggleActive = async (id: number, currentActive: boolean) => {
    try {
      const targetMutation = useUpdateRestaurant(id); // create instant local reference
      await targetMutation.mutateAsync({ isActive: !currentActive });
      showToast({
        type: 'success',
        title: 'Status Toggled',
        message: `Restaurant is now ${!currentActive ? 'Open/Active' : 'Closed/Inactive'}.`
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Action Failed',
        message: 'Could not toggle restaurant status.'
      });
    }
  };

  const openEdit = (rest: any) => {
    setSelectedRestId(rest.id);
    reset({
      name: rest.name,
      description: rest.description || '',
      address: rest.address || '',
      phoneNumber: rest.phoneNumber || ''
    });
    setView('edit');
  };

  const openDetail = (restId: number) => {
    setSelectedRestId(restId);
    setView('detail');
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <div className="w-10 h-10 rounded-full border-3 border-orange-200 border-t-orange-600 animate-spin" />
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Syncing restaurant spaces...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      
      {/* 1. BREADCRUMB / GO BACK ACTIONS */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-zinc-900/50">
        <div>
          {view === 'list' ? (
            <>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">Restaurants Management</h1>
              <p className="text-xs text-slate-400 dark:text-zinc-500">Configure profile details, toggle active states, and monitor approvals.</p>
            </>
          ) : (
            <button
              onClick={() => setView('list')}
              className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Listing</span>
            </button>
          )}
        </div>

        {view === 'list' && (
          <button
            onClick={() => {
              setView('create');
              reset({ name: '', description: '', address: '', phoneNumber: '' });
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-lg shadow-orange-600/20 hover:shadow-orange-500/30 transition-all scale-100 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Restaurant</span>
          </button>
        )}
      </div>

      {/* 2. LIST VIEW ROUTE */}
      {view === 'list' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.length === 0 ? (
            <div className="col-span-full py-16 text-center rounded-3xl border border-dashed border-slate-200 dark:border-zinc-800 bg-white/20 dark:bg-zinc-950/20 p-8 space-y-4">
              <Store className="w-12 h-12 text-slate-350 mx-auto" />
              <h3 className="text-lg font-bold text-slate-850 dark:text-zinc-200">No Restaurants Registered</h3>
              <p className="text-xs text-slate-400 dark:text-zinc-500 max-w-sm mx-auto">You do not own any restaurants yet. Register a new kitchen space to begin listing dishes and accepting client deliveries.</p>
            </div>
          ) : (
            restaurants.map((rest) => {
              const isCurrentActive = rest.id === activeRestaurantId;
              return (
                <div
                  key={rest.id}
                  className={`
                    bg-white dark:bg-zinc-900 border p-6 rounded-3xl shadow-sm flex flex-col justify-between space-y-5 transition-all relative overflow-hidden group
                    ${isCurrentActive ? 'border-orange-500/40 ring-1 ring-orange-500/20 shadow-orange-500/5' : 'border-slate-200/60 dark:border-zinc-850'}
                  `}
                >
                  {/* Current Active Workspace Indicator Flag */}
                  {isCurrentActive && (
                    <div className="absolute top-0 right-0 bg-orange-600 text-white text-[8px] font-extrabold uppercase px-3 py-1 rounded-bl-xl tracking-wider">
                      Selected Workspace
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-0.5 min-w-0 pr-8">
                        <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white truncate">{rest.name}</h3>
                        <p className="text-[10px] text-slate-450 dark:text-zinc-500 font-bold">ID: #{rest.id}</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">{rest.description || 'No description provided.'}</p>

                    <div className="space-y-1.5 text-xs text-slate-400 dark:text-zinc-500">
                      <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-350" /><span className="truncate">{rest.address || 'No Address Listed'}</span></div>
                      <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-350" /><span>{rest.phoneNumber || 'No Phone Listed'}</span></div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 dark:border-zinc-850 pt-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    
                    {/* Status Indicators */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-extrabold uppercase border ${
                        rest.isApproved
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400'
                      }`}>
                        {rest.isApproved ? 'Approved' : 'Pending Approval'}
                      </span>

                      {/* Active Status Switcher Toggle Button */}
                      <button
                        onClick={() => handleToggleActive(rest.id, rest.isActive)}
                        className={`
                          px-2 py-0.5 rounded-lg text-[9px] font-extrabold uppercase border select-none transition-colors
                          ${
                            rest.isActive
                              ? 'bg-sky-500/10 border-sky-500/20 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20'
                              : 'bg-zinc-500/10 border-zinc-500/20 text-zinc-550 dark:text-zinc-400 hover:bg-zinc-500/20'
                          }
                        `}
                      >
                        {rest.isActive ? 'Active Shop' : 'Suspended'}
                      </button>
                    </div>

                    {/* Operational Action Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                      <button
                        onClick={() => openDetail(rest.id)}
                        className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800 text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white border border-slate-150 dark:border-zinc-700 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => openEdit(rest)}
                        className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800 text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-white border border-slate-150 dark:border-zinc-700 transition-colors"
                        title="Edit Profile"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      
                      {!isCurrentActive && rest.isApproved && (
                        <button
                          onClick={() => {
                            setActiveRestaurantId(rest.id);
                            showToast({
                              type: 'success',
                              title: 'Workspace Active',
                              message: `Switched active management workspace to ${rest.name}`
                            });
                          }}
                          className="px-2.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs transition-colors"
                        >
                          Select
                        </button>
                      )}
                    </div>

                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 3. CREATE RESTAURANT FORM VIEW */}
      {view === 'create' && (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-6 rounded-3xl max-w-xl mx-auto shadow-sm text-left">
          <div className="pb-4 border-b border-slate-100 dark:border-zinc-850 mb-6">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">Register New Kitchen</h2>
            <p className="text-xs text-slate-400 mt-1">Submit your profile coordinates. All new kitchen requests must audit review before accepting orders.</p>
          </div>

          <form onSubmit={handleSubmit(handleCreateSubmit)} className="space-y-5">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Kitchen Name *</label>
              <input
                type="text"
                {...register('name')}
                placeholder="e.g. Gourmet Burger Kitchen"
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.name ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.name && <p className="text-[10px] font-bold text-rose-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Description</label>
              <textarea
                rows={3}
                {...register('description')}
                placeholder="Brief summary of cuisine specialties, ingredients, or brand history..."
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.description ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.description && <p className="text-[10px] font-bold text-rose-500">{errors.description.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Physical Address *</label>
              <input
                type="text"
                {...register('address')}
                placeholder="Street address, city, postcode coordinates..."
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.address ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.address && <p className="text-[10px] font-bold text-rose-500">{errors.address.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Merchant Phone Contact</label>
              <input
                type="text"
                {...register('phoneNumber')}
                placeholder="e.g. +15550192834"
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.phoneNumber ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.phoneNumber && <p className="text-[10px] font-bold text-rose-500">{errors.phoneNumber.message}</p>}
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
                {isSubmitting || createMutation.isPending ? 'Registering...' : 'Register Restaurant'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. EDIT RESTAURANT FORM VIEW */}
      {view === 'edit' && (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-6 rounded-3xl max-w-xl mx-auto shadow-sm text-left">
          <div className="pb-4 border-b border-slate-100 dark:border-zinc-850 mb-6">
            <h2 className="font-extrabold text-lg text-slate-900 dark:text-white">Modify Kitchen Info</h2>
            <p className="text-xs text-slate-400 mt-1">Update profile variables of {selectedRest?.name}. Changes will reflect on client platforms instantly.</p>
          </div>

          <form onSubmit={handleSubmit(handleUpdateSubmit)} className="space-y-5">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Kitchen Name *</label>
              <input
                type="text"
                {...register('name')}
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.name ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.name && <p className="text-[10px] font-bold text-rose-500">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Description</label>
              <textarea
                rows={3}
                {...register('description')}
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.description ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.description && <p className="text-[10px] font-bold text-rose-500">{errors.description.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Physical Address *</label>
              <input
                type="text"
                {...register('address')}
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.address ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.address && <p className="text-[10px] font-bold text-rose-500">{errors.address.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Merchant Phone Contact</label>
              <input
                type="text"
                {...register('phoneNumber')}
                className={`w-full px-4 py-2.5 rounded-2xl border text-xs bg-slate-50 dark:bg-zinc-950/50 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${errors.phoneNumber ? 'border-rose-500 ring-rose-500/20' : 'border-slate-200'}`}
              />
              {errors.phoneNumber && <p className="text-[10px] font-bold text-rose-500">{errors.phoneNumber.message}</p>}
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
                {isSubmitting || updateMutation.isPending ? 'Updating...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. RESTAURANT DETAILS VIEW */}
      {view === 'detail' && selectedRest && (
        <div className="bg-white dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-850 p-6 rounded-3xl max-w-2xl mx-auto shadow-sm space-y-6 text-left">
          
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-zinc-850">
            <div>
              <h2 className="font-extrabold text-lg sm:text-xl text-slate-900 dark:text-white">{selectedRest.name}</h2>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">ID Code: #{selectedRest.id}</span>
            </div>
            
            <button
              onClick={() => openEdit(selectedRest)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:border-zinc-700 dark:text-zinc-200 transition-colors"
            >
              <Edit2 className="w-3 h-3" />
              <span>Modify Details</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-[10px] font-bold uppercase text-slate-400">Description</h4>
              <p className="text-xs text-slate-650 dark:text-zinc-350 leading-relaxed mt-1">{selectedRest.description || 'No description listed for this kitchen space.'}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h4 className="text-[10px] font-bold uppercase text-slate-400">Operational Address</h4>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-450 mt-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-350" />
                  <span>{selectedRest.address || 'No address coordinates listed.'}</span>
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-bold uppercase text-slate-400">Business Telephone</h4>
                <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-450 mt-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-350" />
                  <span>{selectedRest.phoneNumber || 'No telephone parameters listed.'}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-100 dark:border-zinc-850 pt-4">
              <div>
                <h4 className="text-[10px] font-bold uppercase text-slate-400">Auditing Approval Status</h4>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                    selectedRest.isApproved
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-450'
                      : 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-450'
                  }`}>
                    {selectedRest.isApproved ? 'Approved Merchant' : 'Awaiting Audit Review'}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-bold uppercase text-slate-400">Live Operating Status</h4>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${
                    selectedRest.isActive
                      ? 'bg-sky-500/10 border-sky-500/20 text-sky-600 dark:text-sky-450'
                      : 'bg-zinc-500/10 border-zinc-500/20 text-zinc-500 dark:text-zinc-450'
                  }`}>
                    {selectedRest.isActive ? 'Live / Open' : 'Closed / Suspended'}
                  </span>
                  <button
                    onClick={() => handleToggleActive(selectedRest.id, selectedRest.isActive)}
                    className="text-xs text-orange-600 hover:text-orange-500 font-bold px-2 py-1 rounded-lg hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-950/20 transition-all select-none"
                  >
                    Toggle operating
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-zinc-850 flex items-center justify-between">
            <div className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Created {new Date(selectedRest.createdAt).toLocaleDateString()}</span>
            </div>

            <button
              onClick={() => setView('list')}
              className="px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-650 hover:text-slate-850 text-xs font-bold border border-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:border-zinc-700 dark:text-zinc-200 transition-all"
            >
              Done
            </button>
          </div>

        </div>
      )}

    </div>
  );
}
