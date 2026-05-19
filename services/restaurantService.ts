import { api } from '@/lib/api';

export interface Restaurant {
  id: number;
  name: string;
  description: string;
  address: string;
  phoneNumber?: string;
  logoUrl?: string;
  isApproved?: boolean; // Optional parameter based on backend definition
}

/**
 * Universal data extractor that safely unpacks envelopes (e.g. { success: true, data: [...] })
 * and falls back to raw data if no envelope exists.
 */
function extractData<T>(response: unknown): T {
  if (response && typeof response === 'object') {
    const raw = response as Record<string, unknown>;
    if (raw.data !== undefined) {
      return raw.data as T;
    }
    if (raw.Data !== undefined) {
      return raw.Data as T;
    }
  }
  return response as T;
}

export const restaurantService = {
  /**
   * Fetch all restaurants
   * Endpoint: GET /api/Restaurants
   */
  async getRestaurants(): Promise<Restaurant[]> {
    const response = await api.get<unknown>('/api/Restaurants');
    return extractData<Restaurant[]>(response);
  },

  /**
   * Fetch a single restaurant by ID
   * Endpoint: GET /api/Restaurants/{id}
   */
  async getRestaurantById(id: number | string): Promise<Restaurant> {
    const response = await api.get<unknown>(`/api/Restaurants/${id}`);
    return extractData<Restaurant>(response);
  }
};
