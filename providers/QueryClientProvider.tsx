'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider as TanstackProvider } from '@tanstack/react-query';

export const QueryClientProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute stale time
            refetchOnWindowFocus: false,
            retry: 1, // Only retry once to avoid excessive fail logs
          },
        },
      })
  );

  return <TanstackProvider client={queryClient}>{children}</TanstackProvider>;
};

export default QueryClientProvider;
