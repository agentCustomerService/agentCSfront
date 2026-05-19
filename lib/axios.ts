import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Standardize error responses to match our ApiResponse interface
    let message = 'An unexpected error occurred';
    let errors: string[] = [];

    if (error.response) {
      const responseData = error.response.data;
      if (responseData) {
        message = responseData.message || responseData.title || message;
        if (Array.isArray(responseData.errors)) {
          errors = responseData.errors;
        } else if (typeof responseData.errors === 'object' && responseData.errors !== null) {
          // Handle ASP.NET Core MVC Validation Errors Dictionary
          errors = Object.values(responseData.errors).flat() as string[];
        } else if (typeof responseData.error === 'string') {
          errors = [responseData.error];
        }
      }
    } else if (error.request) {
      message = 'Failed to connect to the server. Please check if the backend is running.';
    } else {
      message = error.message || message;
    }

    return Promise.reject({
      success: false,
      message,
      errors,
      status: error.response?.status,
    });
  }
);

export default axiosInstance;
