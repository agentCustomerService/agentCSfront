'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useMyRestaurants } from '@/hooks/useOwnerQueries';
import { RestaurantDto } from '@/types';

interface OwnerContextType {
  restaurants: RestaurantDto[];
  activeRestaurant: RestaurantDto | null;
  activeRestaurantId: number | null;
  setActiveRestaurantId: (id: number) => void;
  isLoading: boolean;
  refetchRestaurants: () => void;
}

const OwnerContext = createContext<OwnerContextType | undefined>(undefined);

export const OwnerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data: restaurants = [], isLoading, refetch } = useMyRestaurants();
  const [activeRestaurantId, setActiveRestaurantId] = useState<number | null>(null);

  // Automatically select the first restaurant as active once loaded
  useEffect(() => {
    if (restaurants && restaurants.length > 0) {
      if (activeRestaurantId === null || !restaurants.some(r => r.id === activeRestaurantId)) {
        // Prefer approved active restaurants first, fallback to first in list
        const preferred = restaurants.find(r => r.isApproved && r.isActive) || restaurants[0];
        setActiveRestaurantId(preferred.id);
      }
    } else {
      setActiveRestaurantId(null);
    }
  }, [restaurants, activeRestaurantId]);

  const activeRestaurant = restaurants.find(r => r.id === activeRestaurantId) || null;

  return (
    <OwnerContext.Provider
      value={{
        restaurants,
        activeRestaurant,
        activeRestaurantId,
        setActiveRestaurantId,
        isLoading,
        refetchRestaurants: refetch
      }}
    >
      {children}
    </OwnerContext.Provider>
  );
};

export const useOwnerContext = () => {
  const context = useContext(OwnerContext);
  if (context === undefined) {
    throw new Error('useOwnerContext must be used within an OwnerProvider');
  }
  return context;
};
export default OwnerProvider;
