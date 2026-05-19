import { api } from '@/lib/api';

export interface User {
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'Customer' | 'RestaurantOwner' | 'Admin';
}

export interface RegisterData {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  role: 'Customer' | 'RestaurantOwner';
}

export interface LoginCredentials {
  email: string;
  password?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

/**
 * Robust normalization function to parse auth payloads from ASP.NET Core backend.
 * Accommodates camelCase, PascalCase, nested user shapes, and flat root-level parameters.
 */
function normalizeAuthResponse(data: unknown): AuthResponse {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid authentication response from server');
  }

  let raw = data as Record<string, unknown>;

  // Unpack data envelope if it exists (e.g. { success: true, data: { token, user } })
  if (raw.data && typeof raw.data === 'object') {
    raw = raw.data as Record<string, unknown>;
  } else if (raw.Data && typeof raw.Data === 'object') {
    raw = raw.Data as Record<string, unknown>;
  }

  // 1. Extract token (handles token, Token, accessToken, AccessToken)
  const token = (raw.token || raw.Token || raw.accessToken || raw.AccessToken) as string | undefined;
  if (!token) {
    throw new Error('Authentication token is missing from server response');
  }

  // 2. Extract or build User object (nested vs flat)
  let userObj: Record<string, unknown> = {};
  if (raw.user && typeof raw.user === 'object') {
    userObj = raw.user as Record<string, unknown>;
  } else if (raw.User && typeof raw.User === 'object') {
    userObj = raw.User as Record<string, unknown>;
  } else {
    userObj = raw; // fallback if user properties are flat at root
  }

  const email = (userObj.email || userObj.Email || '') as string;
  const firstName = (userObj.firstName || userObj.FirstName || '') as string;
  const lastName = (userObj.lastName || userObj.LastName || '') as string;
  const id = (userObj.id || userObj.Id || '') as string;

  // Extract role/roles
  let rawRole = 'Customer';
  if (userObj.role) {
    rawRole = String(userObj.role);
  } else if (userObj.Role) {
    rawRole = String(userObj.Role);
  } else if (Array.isArray(userObj.roles) && userObj.roles.length > 0) {
    rawRole = String(userObj.roles[0]);
  } else if (Array.isArray(userObj.Roles) && userObj.Roles.length > 0) {
    rawRole = String(userObj.Roles[0]);
  }

  // 3. Normalize role string safely
  let role: 'Customer' | 'RestaurantOwner' | 'Admin' = 'Customer';
  const cleanRole = rawRole.trim().toLowerCase();
  if (cleanRole === 'restaurantowner' || cleanRole === 'owner') {
    role = 'RestaurantOwner';
  } else if (cleanRole === 'admin') {
    role = 'Admin';
  }

  return {
    token,
    user: {
      id,
      email,
      firstName,
      lastName,
      role,
    },
  };
}

export const authService = {
  /**
   * Register a new user in the system
   * Endpoint: POST /api/Auth/register
   */
  async register(data: RegisterData): Promise<{ message: string }> {
    const rawData = await api.post<unknown>('/api/Auth/register', data);
    if (rawData && typeof rawData === 'object') {
      const raw = rawData as Record<string, unknown>;
      const message = (raw.message || raw.Message || 'Registration successful!') as string;
      return { message };
    }
    return { message: 'Registration successful!' };
  },

  /**
   * Authenticate a user and receive JWT token
   * Endpoint: POST /api/Auth/login
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const rawData = await api.post<unknown>('/api/Auth/login', credentials);
    return normalizeAuthResponse(rawData);
  }
};
