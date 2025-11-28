/**
 * API Configuration and Service
 * Handles all API calls to the backend
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
    details?: any;
  };
}

export interface User {
  _id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export interface Traveler {
  _id: string;
  userId: string;
  currentCountry: string;
  destinationCountry: string;
  travelDateFrom: string;
  travelDateTo: string;
  maxSize: 'small' | 'medium' | 'large';
  maxWeight: number;
  compensation: number;
  spacePhoto?: string;
  status: 'active' | 'inactive' | 'completed';
}

export interface PackageRequest {
  _id: string;
  userId: string;
  itemDescription: string;
  originCountry: string;
  destinationCountry: string;
  packageSize: 'small' | 'medium' | 'large';
  packageWeight: number;
  budget: number;
  status: 'pending' | 'matched' | 'in_transit' | 'delivered' | 'cancelled';
}

export interface Match {
  _id: string;
  travelerId: Traveler;
  packageRequestId: PackageRequest;
  matchScore: number;
  compatibilityReasons: string[];
  status: 'suggested' | 'accepted' | 'rejected' | 'completed';
  negotiatedPrice?: number;
  messages?: Array<{
    senderId: string;
    message: string;
    timestamp: string;
  }>;
}

// Helper function to get auth token from localStorage
export const getToken = (): string | null => {
  return localStorage.getItem('token');
};

// Helper function to set auth token
export const setToken = (token: string): void => {
  localStorage.setItem('token', token);
};

// Helper function to remove auth token
export const removeToken = (): void => {
  localStorage.removeItem('token');
};

// Base fetch function with error handling
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const token = getToken();
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data: ApiResponse<T> = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'An error occurred');
    }

    if (!data.success) {
      throw new Error(data.error?.message || 'Request failed');
    }

    return data as T;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error occurred');
  }
};

// Auth API
export const authApi = {
  register: async (userData: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
  }): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    if (response.token) {
      setToken(response.token);
    }
    
    return response;
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (response.token) {
      setToken(response.token);
    }
    
    return response;
  },

  getMe: async (): Promise<{ user: User }> => {
    return apiRequest<{ user: User }>('/auth/me');
  },

  logout: (): void => {
    removeToken();
  },
};

// Travelers API
export const travelersApi = {
  create: async (travelerData: {
    currentCountry: string;
    destinationCountry: string;
    travelDateFrom: string;
    travelDateTo: string;
    maxSize: 'small' | 'medium' | 'large';
    maxWeight: number;
    compensation: number;
    spacePhoto?: File | string;
  }): Promise<{ success: boolean; traveler: Traveler }> => {
    const formData = new FormData();
    
    Object.entries(travelerData).forEach(([key, value]) => {
      if (key === 'spacePhoto' && value instanceof File) {
        formData.append('spacePhoto', value);
      } else if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    const token = getToken();
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/travelers`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to create traveler');
    }
    return data;
  },

  getAll: async (filters?: {
    destinationCountry?: string;
    travelDateFrom?: string;
    travelDateTo?: string;
  }): Promise<{ success: boolean; count: number; travelers: Traveler[] }> => {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value);
      });
    }
    const query = queryParams.toString();
    return apiRequest(`/travelers${query ? `?${query}` : ''}`);
  },

  getMyTrips: async (): Promise<{ success: boolean; count: number; travelers: Traveler[] }> => {
    return apiRequest('/travelers/my-trips');
  },

  update: async (
    id: string,
    travelerData: Partial<Traveler>
  ): Promise<{ success: boolean; traveler: Traveler }> => {
    return apiRequest(`/travelers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(travelerData),
    });
  },

  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    return apiRequest(`/travelers/${id}`, {
      method: 'DELETE',
    });
  },
};

// Package Requests API
export const requestsApi = {
  create: async (requestData: {
    itemDescription: string;
    originCountry: string;
    destinationCountry: string;
    packageSize: 'small' | 'medium' | 'large';
    packageWeight: number;
    budget: number;
  }): Promise<{ success: boolean; packageRequest: PackageRequest }> => {
    return apiRequest('/requests', {
      method: 'POST',
      body: JSON.stringify(requestData),
    });
  },

  getAll: async (filters?: {
    originCountry?: string;
    destinationCountry?: string;
    status?: string;
  }): Promise<{ success: boolean; count: number; requests: PackageRequest[] }> => {
    const queryParams = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) queryParams.append(key, value);
      });
    }
    const query = queryParams.toString();
    return apiRequest(`/requests${query ? `?${query}` : ''}`);
  },

  getMyRequests: async (): Promise<{ success: boolean; count: number; requests: PackageRequest[] }> => {
    return apiRequest('/requests/my-requests');
  },

  update: async (
    id: string,
    requestData: Partial<PackageRequest>
  ): Promise<{ success: boolean; packageRequest: PackageRequest }> => {
    return apiRequest(`/requests/${id}`, {
      method: 'PUT',
      body: JSON.stringify(requestData),
    });
  },

  delete: async (id: string): Promise<{ success: boolean; message: string }> => {
    return apiRequest(`/requests/${id}`, {
      method: 'DELETE',
    });
  },
};

// Matches API
export const matchesApi = {
  getSuggestions: async (): Promise<{ success: boolean; count: number; matches: Match[] }> => {
    return apiRequest('/matches/suggestions');
  },

  getMyMatches: async (): Promise<{ success: boolean; count: number; matches: Match[] }> => {
    return apiRequest('/matches/my-matches');
  },

  accept: async (id: string, negotiatedPrice?: number): Promise<{ success: boolean; match: Match }> => {
    return apiRequest(`/matches/${id}/accept`, {
      method: 'POST',
      body: JSON.stringify({ negotiatedPrice }),
    });
  },

  reject: async (id: string): Promise<{ success: boolean; message: string; match: Match }> => {
    return apiRequest(`/matches/${id}/reject`, {
      method: 'POST',
    });
  },

  sendMessage: async (id: string, message: string): Promise<{ success: boolean; match: Match }> => {
    return apiRequest(`/matches/${id}/message`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },
};

// Profile API
export const profileApi = {
  get: async (): Promise<{
    user: User;
    stats: {
      totalTrips: number;
      totalRequests: number;
      completedDeliveries: number;
      rating: number;
    };
  }> => {
    const response = await apiRequest<{
      success: boolean;
      user: User;
      stats: {
        totalTrips: number;
        totalRequests: number;
        completedDeliveries: number;
        rating: number;
      };
    }>('/profile');
    // Extract user and stats from response (handles both {success, user, stats} and {user, stats} formats)
    return {
      user: response.user,
      stats: response.stats,
    };
  },

  update: async (userData: {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
  }): Promise<{ success: boolean; user: User }> => {
    return apiRequest('/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },
};

// Health check
export const healthCheck = async (): Promise<{ success: boolean; message: string; timestamp: string }> => {
  return apiRequest('/health');
};

