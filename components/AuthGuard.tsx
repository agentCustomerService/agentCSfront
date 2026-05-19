'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: ('Customer' | 'RestaurantOwner' | 'Admin')[];
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, isLoading, isInitialized } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isInitialized && !isLoading) {
      if (!isAuthenticated) {
        // Not logged in -> Redirect to login
        router.push('/login');
      } else if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        // Logged in but doesn't have required role -> Redirect to Home
        router.push('/');
      }
    }
  }, [isAuthenticated, user, isLoading, isInitialized, allowedRoles, router]);

  // Loading state
  if (isLoading || !isInitialized) {
    return (
      <div className="flex flex-col flex-1 items-center justify-center min-h-[60vh] gap-4">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-orange-200 dark:border-zinc-800" />
          <div className="absolute inset-0 rounded-full border-4 border-t-orange-600 dark:border-t-orange-400 animate-spin" />
        </div>
        <p className="text-sm font-semibold tracking-wider uppercase text-orange-600/70 dark:text-orange-400/70 animate-pulse">
          Securing session...
        </p>
      </div>
    );
  }

  // If authenticated and role matches, render children
  if (isAuthenticated && (!allowedRoles || (user && allowedRoles.includes(user.role)))) {
    return <>{children}</>;
  }

  // Return null or placeholder while redirecting
  return (
    <div className="flex flex-col flex-1 items-center justify-center min-h-[60vh]">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-4 border-orange-200 dark:border-zinc-800" />
        <div className="absolute inset-0 rounded-full border-4 border-t-orange-600 dark:border-t-orange-400 animate-spin" />
      </div>
    </div>
  );
};

export default AuthGuard;
