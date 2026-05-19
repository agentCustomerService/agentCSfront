'use client';

import React from 'react';
import { AuthGuard } from '@/components/AuthGuard';
import { OwnerProvider } from '@/context/OwnerContext';
import { OwnerLayout } from '@/components/layout/OwnerLayout';

export default function BusinessConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard allowedRoles={['RestaurantOwner']}>
      <OwnerProvider>
        <OwnerLayout>
          {children}
        </OwnerLayout>
      </OwnerProvider>
    </AuthGuard>
  );
}
