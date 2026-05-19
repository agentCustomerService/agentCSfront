import { api } from '@/lib/api';

export interface MenuItem {
  id: number;
  restaurantId: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isAvailable: boolean;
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

export const menuService = {
  /**
   * Fetch menu items for a specific restaurant.
   * Attempts GET /api/MenuItems/restaurant/{restaurantId}/available first,
   * falling back to GET /api/MenuItems/restaurant/{restaurantId} if needed.
   */
  async getMenuByRestaurantId(restaurantId: number | string): Promise<MenuItem[]> {
    try {
      const response = await api.get<unknown>(`/api/MenuItems/restaurant/${restaurantId}/available`);
      return extractData<MenuItem[]>(response);
    } catch (err) {
      console.warn('Failed to fetch available items, trying fallback endpoint:', err);
      const response = await api.get<unknown>(`/api/MenuItems/restaurant/${restaurantId}`);
      return extractData<MenuItem[]>(response);
    }
  }
};
