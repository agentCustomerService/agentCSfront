'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useOwnerContext } from '@/context/OwnerContext';
import { useToast } from '@/context/ToastContext';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Menu as MenuIcon,
  ShoppingBag,
  Bell,
  User,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Store,
  Compass
} from 'lucide-react';

interface OwnerLayoutProps {
  children: React.ReactNode;
}

export const OwnerLayout: React.FC<OwnerLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { restaurants, activeRestaurant, activeRestaurantId, setActiveRestaurantId, isLoading } = useOwnerContext();
  const { showToast } = useToast();
  const pathname = usePathname();
  const router = useRouter();

  // Component states
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isRestaurantSelectorOpen, setIsRestaurantSelectorOpen] = useState(false);

  // Mock Notifications for the Owner
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'New Order Received', message: 'Order #3001 at Gourmet Burger Kitchen ($57.00)', time: '5m ago', read: false },
    { id: 2, title: 'Approval Update', message: 'Sakura Sushi Lounge is currently pending admin review.', time: '1h ago', read: false },
    { id: 3, title: 'Inventory Alert', message: 'Craft IPA Pale Ale was marked out of stock.', time: '1d ago', read: true }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    showToast({
      type: 'info',
      title: 'Notifications updated',
      message: 'All notifications marked as read.'
    });
    setIsNotificationsOpen(false);
  };

  // Nav links
  const navItems = [
    { name: 'Dashboard', href: '/owner', icon: LayoutDashboard },
    { name: 'Restaurants', href: '/owner/restaurants', icon: Store },
    { name: 'Menu Items', href: '/owner/menu', icon: UtensilsCrossed, disabled: !activeRestaurantId },
    { name: 'Orders Hub', href: '/owner/orders', icon: ShoppingBag, disabled: !activeRestaurantId }
  ];

  // Breadcrumbs generator
  const getBreadcrumbs = () => {
    const paths = pathname.split('/').filter(Boolean);
    return (
      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 dark:text-zinc-500">
        <span>Business Console</span>
        {paths.map((p, index) => {
          const href = '/' + paths.slice(0, index + 1).join('/');
          const isLast = index === paths.length - 1;
          const name = p.charAt(0).toUpperCase() + p.slice(1);
          return (
            <React.Fragment key={p}>
              <span className="text-slate-300 dark:text-zinc-700">/</span>
              {isLast ? (
                <span className="text-slate-800 dark:text-zinc-200 font-bold">{name === 'Owner' ? 'Overview' : name}</span>
              ) : (
                <Link href={href} className="hover:text-slate-600 dark:hover:text-zinc-300 transition-colors">
                  {name === 'Owner' ? 'Overview' : name}
                </Link>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex bg-slate-50/50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 font-sans">
      
      {/* 1. SIDEBAR (DESKTOP) */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-zinc-900 text-zinc-100 border-r border-zinc-800/80 p-5 relative z-30">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-4 border-b border-zinc-850">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center font-bold text-white shadow-md shadow-orange-500/20">
            t
          </div>
          <div>
            <h2 className="text-sm font-extrabold tracking-tight text-white leading-none">talabat</h2>
            <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mt-1 block">Partner Hub</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 mt-8 space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/owner' && pathname.startsWith(item.href));
            const Icon = item.icon;
            
            if (item.disabled) {
              return (
                <div
                  key={item.name}
                  className="flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold text-zinc-600 dark:text-zinc-700 cursor-not-allowed select-none"
                  title="Create and activate a restaurant first!"
                >
                  <Icon className="w-4.5 h-4.5 opacity-40" />
                  <span>{item.name}</span>
                  <span className="ml-auto text-[9px] bg-zinc-800 text-zinc-500 py-0.5 px-1.5 rounded-lg uppercase tracking-wider font-bold">Locked</span>
                </div>
              );
            }

            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold tracking-wide transition-all duration-200 group
                  ${
                    isActive
                      ? 'bg-orange-600 text-white shadow-md shadow-orange-600/10'
                      : 'text-zinc-400 hover:bg-zinc-850 hover:text-white'
                  }
                `}
              >
                <Icon className={`w-4.5 h-4.5 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-white'}`} />
                <span>{item.name}</span>
                {isActive && <div className="w-1.5 h-1.5 rounded-full bg-white ml-auto" />}
              </Link>
            );
          })}
        </nav>

        {/* Global Dashboard Escape Hatch */}
        <div className="pt-4 border-t border-zinc-850">
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold text-zinc-400 hover:bg-zinc-850 hover:text-white transition-colors"
          >
            <Compass className="w-4.5 h-4.5 text-zinc-500" />
            <span>Customer Portal</span>
          </Link>
        </div>

        {/* Sidebar Footer User Section */}
        <div className="pt-4 border-t border-zinc-850 mt-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-zinc-800 text-orange-400 flex items-center justify-center font-bold text-xs uppercase border border-zinc-700">
            {user?.firstName?.charAt(0) || 'O'}{user?.lastName?.charAt(0) || 'W'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-white truncate leading-none">{user?.firstName} {user?.lastName}</p>
            <span className="text-[10px] text-zinc-500 truncate block mt-0.5">{user?.email}</span>
          </div>
          <button
            onClick={() => {
              logout();
              showToast({ type: 'info', title: 'Signed out', message: 'You have logged out of your session.' });
            }}
            className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-rose-400 transition-colors"
            title="Log Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* MOBILE SIDEBAR PANEL */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden animate-fade-in">
          {/* Overlay */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileSidebarOpen(false)} />
          
          <aside className="relative flex flex-col w-72 bg-zinc-950 border-r border-zinc-900 p-5 text-zinc-100 z-50">
            <div className="flex items-center justify-between pb-6 border-b border-zinc-900">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-orange-600 flex items-center justify-center font-bold text-white text-sm">t</div>
                <span className="text-sm font-extrabold text-white">talabat Business</span>
              </div>
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex-1 mt-6 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/owner' && pathname.startsWith(item.href));
                const Icon = item.icon;
                
                if (item.disabled) {
                  return (
                    <div
                      key={item.name}
                      className="flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold text-zinc-700 cursor-not-allowed select-none"
                    >
                      <Icon className="w-4.5 h-4.5 opacity-40" />
                      <span>{item.name}</span>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsMobileSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all duration-200
                      ${
                        isActive
                          ? 'bg-orange-600 text-white'
                          : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
                      }
                    `}
                  >
                    <Icon className="w-4.5 h-4.5" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-zinc-900">
              <Link
                href="/"
                onClick={() => setIsMobileSidebarOpen(false)}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold text-zinc-400 hover:bg-zinc-900 hover:text-white transition-colors"
              >
                <Compass className="w-4.5 h-4.5 text-zinc-500" />
                <span>Customer Portal</span>
              </Link>
            </div>

            <div className="pt-4 border-t border-zinc-900 mt-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-zinc-800 text-orange-400 flex items-center justify-center font-bold text-xs">
                OW
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-white truncate leading-none">{user?.firstName}</p>
                <span className="text-[10px] text-zinc-500 truncate block">{user?.email}</span>
              </div>
              <button
                onClick={() => {
                  logout();
                  setIsMobileSidebarOpen(false);
                }}
                className="p-1.5 rounded-lg hover:bg-zinc-900 text-zinc-500 hover:text-rose-400"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 2. MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* TOP HEADERBAR */}
        <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-200/60 dark:border-zinc-900/60 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md px-6 shadow-sm">
          
          {/* Mobile Hamburguer Toggle & Breadcrumbs */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
            
            <div className="hidden sm:block">
              {getBreadcrumbs()}
            </div>
          </div>

          {/* Right Header Panel Actions */}
          <div className="flex items-center gap-4">
            
            {/* ACTIVE RESTAURANT SELECTOR DROPDOWN */}
            {restaurants.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setIsRestaurantSelectorOpen(!isRestaurantSelectorOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-800 dark:text-zinc-200 text-xs font-bold hover:bg-slate-50 dark:hover:bg-zinc-850 shadow-sm transition-all select-none"
                >
                  <Store className="w-3.5 h-3.5 text-orange-500" />
                  <span className="max-w-[120px] sm:max-w-[180px] truncate">
                    {activeRestaurant ? activeRestaurant.name : 'Select Kitchen'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
                </button>

                {isRestaurantSelectorOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsRestaurantSelectorOpen(false)} />
                    <div className="absolute right-0 mt-1.5 w-60 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2 shadow-xl z-20 animate-fade-in text-left">
                      <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100 dark:border-zinc-850 mb-1">
                        Switch Kitchen Space
                      </div>
                      <div className="max-h-56 overflow-y-auto space-y-0.5">
                        {restaurants.map((rest) => (
                          <button
                            key={rest.id}
                            onClick={() => {
                              setActiveRestaurantId(rest.id);
                              setIsRestaurantSelectorOpen(false);
                              showToast({
                                type: 'success',
                                title: 'Workspace switched',
                                message: `Now managing ${rest.name}`
                              });
                            }}
                            className={`
                              w-full text-left px-3 py-2 rounded-xl text-xs flex flex-col gap-0.5 hover:bg-slate-50 dark:hover:bg-zinc-850 transition-colors
                              ${rest.id === activeRestaurantId ? 'bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 font-bold border border-orange-100/35 dark:border-orange-900/10' : 'text-slate-600 dark:text-zinc-400'}
                            `}
                          >
                            <span className="truncate">{rest.name}</span>
                            <span className="text-[9px] opacity-75 truncate">{rest.address || 'No Address'}</span>
                          </button>
                        ))}
                      </div>
                      <div className="border-t border-slate-100 dark:border-zinc-850 mt-1.5 pt-1.5">
                        <Link
                          href="/owner/restaurants?create=true"
                          onClick={() => setIsRestaurantSelectorOpen(false)}
                          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-orange-600 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-950/20 transition-colors"
                        >
                          <span>+ Create New Restaurant</span>
                        </Link>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* NOTIFICATIONS DROPDOWN */}
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="relative p-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-500 dark:text-zinc-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-zinc-850 transition-all shadow-sm"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-orange-500 border-2 border-white dark:border-zinc-950 animate-pulse" />
                )}
              </button>

              {isNotificationsOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsNotificationsOpen(false)} />
                  <div className="absolute right-0 mt-1.5 w-80 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2 shadow-xl z-20 animate-fade-in text-left">
                    <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-zinc-850 mb-1.5">
                      <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">Alert Center ({unreadCount} unread)</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[10px] font-bold text-orange-600 hover:text-orange-500 dark:text-orange-400 dark:hover:text-orange-300 transition-colors"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="space-y-1 max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`
                            px-3 py-2.5 rounded-xl text-xs flex flex-col gap-1 hover:bg-slate-50 dark:hover:bg-zinc-850 transition-colors
                            ${!n.read ? 'bg-orange-50/40 dark:bg-orange-950/5 border-l-2 border-orange-500' : ''}
                          `}
                        >
                          <div className="flex justify-between font-bold text-slate-800 dark:text-zinc-200">
                            <span>{n.title}</span>
                            <span className="text-[9px] font-medium text-slate-400">{n.time}</span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed font-medium">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* PROFILE MENU DROPDOWN */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-850 transition-all shadow-sm select-none"
              >
                <div className="w-7.5 h-7.5 rounded-lg bg-orange-600 text-white font-bold text-xs uppercase flex items-center justify-center border border-orange-500/20">
                  {user?.firstName?.charAt(0) || 'O'}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold leading-none text-slate-800 dark:text-zinc-200">{user?.firstName}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500" />
              </button>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsProfileOpen(false)} />
                  <div className="absolute right-0 mt-1.5 w-48 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-1.5 shadow-xl z-20 animate-fade-in text-left">
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-zinc-850 mb-1">
                      <p className="text-xs font-bold text-slate-800 dark:text-zinc-200 truncate leading-none">{user?.firstName} {user?.lastName}</p>
                      <span className="text-[9px] text-slate-400 truncate block mt-1">{user?.email}</span>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setIsProfileOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>

          </div>

        </header>

        {/* MAIN VIEWS PORT */}
        <main className="flex-1 p-6 relative overflow-hidden bg-slate-50/50 dark:bg-zinc-950/20">
          
          {/* Check if still fetching restaurants */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-3 border-orange-200 dark:border-zinc-850" />
                <div className="absolute inset-0 rounded-full border-3 border-t-orange-600 dark:border-t-orange-400 animate-spin" />
              </div>
              <p className="text-xs font-bold text-orange-600/70 uppercase tracking-widest animate-pulse">Syncing Business Spaces...</p>
            </div>
          ) : (
            children
          )}

        </main>

      </div>

    </div>
  );
};

export default OwnerLayout;
