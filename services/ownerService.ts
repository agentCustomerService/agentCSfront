import { axiosInstance } from '@/lib/axios';
import {
  ApiResponse,
  RestaurantDto,
  MenuItemDto,
  OrderDto,
  OrderStatus,
  LoginResponse
} from '@/types';

export const ownerService = {
  // --- AUTH ---
  async login(credentials: any): Promise<ApiResponse<LoginResponse>> {
    const response = await axiosInstance.post<ApiResponse<LoginResponse>>('/api/Auth/login', credentials);
    return response.data;
  },

  async register(data: any): Promise<ApiResponse<any>> {
    const response = await axiosInstance.post<ApiResponse<any>>('/api/Auth/register', data);
    return response.data;
  },

  // --- RESTAURANTS ---
  async getMyRestaurants(): Promise<ApiResponse<RestaurantDto[]>> {
    const response = await axiosInstance.get<ApiResponse<RestaurantDto[]>>('/api/Restaurants/owner/my-restaurants');
    return response.data;
  },

  async createRestaurant(data: any): Promise<ApiResponse<RestaurantDto>> {
    const response = await axiosInstance.post<ApiResponse<RestaurantDto>>('/api/Restaurants', data);
    return response.data;
  },

  async getRestaurantById(id: number): Promise<ApiResponse<RestaurantDto>> {
    const response = await axiosInstance.get<ApiResponse<RestaurantDto>>(`/api/Restaurants/${id}`);
    return response.data;
  },

  async updateRestaurant(id: number, data: any): Promise<ApiResponse<RestaurantDto>> {
    const response = await axiosInstance.put<ApiResponse<RestaurantDto>>(`/api/Restaurants/${id}`, data);
    return response.data;
  },

  // --- MENU ITEMS ---
  async getMenuItemsByRestaurant(restaurantId: number): Promise<ApiResponse<MenuItemDto[]>> {
    const response = await axiosInstance.get<ApiResponse<MenuItemDto[]>>(`/api/MenuItems/restaurant/${restaurantId}`);
    return response.data;
  },

  async createMenuItem(restaurantId: number, data: any): Promise<ApiResponse<MenuItemDto>> {
    const response = await axiosInstance.post<ApiResponse<MenuItemDto>>(`/api/MenuItems/restaurant/${restaurantId}`, data);
    return response.data;
  },

  async getMenuItemById(id: number): Promise<ApiResponse<MenuItemDto>> {
    const response = await axiosInstance.get<ApiResponse<MenuItemDto>>(`/api/MenuItems/${id}`);
    return response.data;
  },

  async updateMenuItem(id: number, data: any): Promise<ApiResponse<MenuItemDto>> {
    const response = await axiosInstance.put<ApiResponse<MenuItemDto>>(`/api/MenuItems/${id}`, data);
    return response.data;
  },

  async deleteMenuItem(id: number): Promise<ApiResponse<any>> {
    const response = await axiosInstance.delete<ApiResponse<any>>(`/api/MenuItems/${id}`);
    return response.data;
  },

  async toggleMenuItemAvailability(id: number, isAvailable: boolean): Promise<ApiResponse<MenuItemDto>> {
    const response = await axiosInstance.patch<ApiResponse<MenuItemDto>>(`/api/MenuItems/${id}/availability`, { isAvailable });
    return response.data;
  },

  // --- ORDERS ---
  async getOrdersByRestaurant(restaurantId: number): Promise<ApiResponse<OrderDto[]>> {
    const response = await axiosInstance.get<ApiResponse<OrderDto[]>>(`/api/Orders/restaurant/${restaurantId}`);
    return response.data;
  },

  async getOrderById(id: number): Promise<ApiResponse<OrderDto>> {
    const response = await axiosInstance.get<ApiResponse<OrderDto>>(`/api/Orders/${id}`);
    return response.data;
  },

  async updateOrderStatus(id: number, status: OrderStatus | string): Promise<ApiResponse<OrderDto>> {
    const response = await axiosInstance.put<ApiResponse<OrderDto>>(`/api/Orders/${id}/status`, { status });
    return response.data;
  }
};
