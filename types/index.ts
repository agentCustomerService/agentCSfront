export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

export interface UserDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  isActive: boolean;
  createdAt: string;
}

export interface LoginResponse {
  token: string;
  user: UserDto;
}

export interface RestaurantDto {
  id: number;
  name: string;
  description?: string;
  address?: string;
  phoneNumber?: string;
  ownerId: string;
  ownerEmail: string;
  isApproved: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface MenuItemDto {
  id: number;
  restaurantId: number;
  restaurantName: string;
  name: string;
  description?: string;
  category: string;
  price: number;
  isAvailable: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderItemDto {
  id: number;
  menuItemId: number;
  menuItemName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderDto {
  id: number;
  customerId: string;
  customerEmail: string;
  restaurantId: number;
  restaurantName: string;
  status: string;
  totalPrice: number;
  orderDate: string;
  updatedDate?: string;
  notes?: string;
  deliveryAddress?: string;
  items: OrderItemDto[];
}

export enum MenuItemCategory {
  Food = 1,
  Drink = 2
}

export enum OrderStatus {
  Pending = 1,
  Accepted = 2,
  Preparing = 3,
  Ready = 4,
  OutForDelivery = 5,
  Delivered = 6,
  Cancelled = 7
}
