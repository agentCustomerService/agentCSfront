/**
 * Centralized API client wrapping the native fetch API.
 * Provides a clean interface for making HTTP requests to the ASP.NET Core backend.
 * Automatically attaches the JWT bearer token from localStorage if available.
 */

const BASE_URL = 'http://localhost:5159';

interface RequestOptions extends RequestInit {
  params?: Record<string, string>;
  data?: unknown;
}

export interface ApiError {
  message: string;
  status?: number;
  errors?: Record<string, string[]>;
}

/**
 * Custom error class for API response failures
 */
export class ApiResponseError extends Error {
  status?: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status?: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiResponseError';
    this.status = status;
    this.errors = errors;
  }
}

/**
 * Core request helper that wraps fetch
 */
async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, data, headers: customHeaders, ...restOptions } = options;

  // 1. Build URL with query parameters if any
  let url = `${BASE_URL.replace(/\/$/, '')}/${endpoint.replace(/^\//, '')}`;
  if (params) {
    const searchParams = new URLSearchParams(params);
    url += `?${searchParams.toString()}`;
  }

  // 2. Setup Headers
  const headers = new Headers(customHeaders);
  
  // Default to JSON if sending data
  if (data && !(data instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
    restOptions.body = JSON.stringify(data);
  }

  // Attach auth token if we are in the browser
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('auth_token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  // 3. Make Fetch Call
  try {
    const response = await fetch(url, {
      ...restOptions,
      headers,
    });

    // 4. Handle Empty or Non-JSON responses
    const contentType = response.headers.get('content-type');
    let responseData: unknown = null;
    
    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }

    // 5. Check if response is successful (status 200-299)
    if (!response.ok) {
      let errorMessage = 'An unexpected error occurred';
      let validationErrors: Record<string, string[]> | undefined;

      if (responseData) {
        if (typeof responseData === 'object' && responseData !== null) {
          const resObj = responseData as Record<string, unknown>;
          errorMessage = (resObj.message as string) || (resObj.title as string) || errorMessage;
          validationErrors = resObj.errors as Record<string, string[]> | undefined;
        } else if (typeof responseData === 'string' && responseData.trim().length > 0) {
          errorMessage = responseData;
        }
      }

      throw new ApiResponseError(errorMessage, response.status, validationErrors);
    }

    return responseData as T;
  } catch (error: unknown) {
    if (error instanceof ApiResponseError) {
      throw error;
    }
    
    const err = error as Error;
    // Network or connection errors
    throw new ApiResponseError(
      err.message || 'Failed to connect to the server. Please check if the backend is running.',
      503
    );
  }
}

/**
 * Centralized API Client Object
 */
export const api = {
  get: <T>(endpoint: string, options?: Omit<RequestOptions, 'method' | 'data'>) => 
    request<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, data?: unknown, options?: Omit<RequestOptions, 'method' | 'data'>) => 
    request<T>(endpoint, { ...options, method: 'POST', data }),

  put: <T>(endpoint: string, data?: unknown, options?: Omit<RequestOptions, 'method' | 'data'>) => 
    request<T>(endpoint, { ...options, method: 'PUT', data }),

  delete: <T>(endpoint: string, options?: Omit<RequestOptions, 'method' | 'data'>) => 
    request<T>(endpoint, { ...options, method: 'DELETE' }),
};
