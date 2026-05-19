'use client';

import { useAuthContext } from '@/context/AuthContext';

/**
 * Custom hook to easily consume the Auth Context throughout the application.
 */
export const useAuth = () => {
  return useAuthContext();
};
