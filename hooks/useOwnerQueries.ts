import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ownerService } from '@/services/ownerService';
import { MenuItemCategory, OrderStatus } from '@/types';

// ==========================================
// RESTAURANT HOOKS
// ==========================================

export function useMyRestaurants() {
  return useQuery({
    queryKey: ['my-restaurants'],
    queryFn: async () => {
      const res = await ownerService.getMyRestaurants();
      if (!res.success) {
        throw new Error(res.message || 'Failed to fetch restaurants');
      }
      return res.data || [];
    }
  });
}

export function useRestaurantDetails(restaurantId: number) {
  return useQuery({
    queryKey: ['restaurant', restaurantId],
    queryFn: async () => {
      if (!restaurantId) return null;
      const res = await ownerService.getRestaurantById(restaurantId);
      if (!res.success) {
        throw new Error(res.message || 'Failed to fetch restaurant details');
      }
      return res.data || null;
    },
    enabled: !!restaurantId
  });
}

export function useCreateRestaurant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; description?: string; address?: string; phoneNumber?: string }) =>
      ownerService.createRestaurant(data),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['my-restaurants'] });
      }
    }
  });
}

export function useUpdateRestaurant(restaurantId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name?: string; description?: string; address?: string; phoneNumber?: string; isActive?: boolean }) =>
      ownerService.updateRestaurant(restaurantId, data),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['my-restaurants'] });
        queryClient.invalidateQueries({ queryKey: ['restaurant', restaurantId] });
      }
    }
  });
}

// ==========================================
// MENU ITEM HOOKS
// ==========================================

export function useRestaurantMenuItems(restaurantId: number) {
  return useQuery({
    queryKey: ['menu-items', restaurantId],
    queryFn: async () => {
      if (!restaurantId) return [];
      const res = await ownerService.getMenuItemsByRestaurant(restaurantId);
      if (!res.success) {
        throw new Error(res.message || 'Failed to fetch menu items');
      }
      return res.data || [];
    },
    enabled: !!restaurantId
  });
}

export function useMenuItemDetails(itemId: number) {
  return useQuery({
    queryKey: ['menu-item', itemId],
    queryFn: async () => {
      if (!itemId) return null;
      const res = await ownerService.getMenuItemById(itemId);
      if (!res.success) {
        throw new Error(res.message || 'Failed to fetch menu item details');
      }
      return res.data || null;
    },
    enabled: !!itemId
  });
}

export function useCreateMenuItem(restaurantId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; description?: string; category: MenuItemCategory | string | number; price: number; isAvailable?: boolean }) =>
      ownerService.createMenuItem(restaurantId, data),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['menu-items', restaurantId] });
      }
    }
  });
}

export function useUpdateMenuItem(restaurantId: number, itemId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { name?: string; description?: string; category?: MenuItemCategory | string | number; price?: number; isAvailable?: boolean }) =>
      ownerService.updateMenuItem(itemId, data),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['menu-items', restaurantId] });
        queryClient.invalidateQueries({ queryKey: ['menu-item', itemId] });
      }
    }
  });
}

export function useDeleteMenuItem(restaurantId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: number) => ownerService.deleteMenuItem(itemId),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['menu-items', restaurantId] });
      }
    }
  });
}

export function useToggleMenuItemAvailability(restaurantId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, isAvailable }: { itemId: number; isAvailable: boolean }) =>
      ownerService.toggleMenuItemAvailability(itemId, isAvailable),
    onSuccess: (res, variables) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['menu-items', restaurantId] });
        queryClient.invalidateQueries({ queryKey: ['menu-item', variables.itemId] });
      }
    }
  });
}

// ==========================================
// ORDER HOOKS
// ==========================================

export function useRestaurantOrders(restaurantId: number) {
  return useQuery({
    queryKey: ['orders', restaurantId],
    queryFn: async () => {
      if (!restaurantId) return [];
      const res = await ownerService.getOrdersByRestaurant(restaurantId);
      if (!res.success) {
        throw new Error(res.message || 'Failed to fetch restaurant orders');
      }
      return res.data || [];
    },
    enabled: !!restaurantId
  });
}

export function useOrderDetails(orderId: number) {
  return useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      if (!orderId) return null;
      const res = await ownerService.getOrderById(orderId);
      if (!res.success) {
        throw new Error(res.message || 'Failed to fetch order details');
      }
      return res.data || null;
    },
    enabled: !!orderId
  });
}

export function useUpdateOrderStatus(restaurantId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, status }: { orderId: number; status: OrderStatus | string }) =>
      ownerService.updateOrderStatus(orderId, status),
    onSuccess: (res, variables) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ['orders', restaurantId] });
        queryClient.invalidateQueries({ queryKey: ['order', variables.orderId] });
      }
    }
  });
}
