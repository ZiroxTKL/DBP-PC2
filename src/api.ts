import axios from 'axios';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface TokenResponse {
  token: string;
}


export interface LocationResource {
  id: number;
  name: string;
  building: string;
  floor: number;
  status: string;
  description: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface Ticket {
  id: number;
  resourceId: number;
  resourceName: string;
  description: string;
  status: 'OPEN' | 'CLOSED';
}

const rawBaseURL =
  import.meta.env.VITE_API_URL || 'https://aulasoporte-api.aaron-navarro.workers.dev/api';

export const api = axios.create({
  baseURL: rawBaseURL.replace(/\/+$/, ''),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token && config.headers && !config.url?.includes('/auth/')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !error.config?.url?.includes('/auth/')
    ) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export function apiError(err: unknown) {
  if (axios.isAxiosError<{ code?: string; message?: string }>(err) && err.response) {
    return {
      status: err.response.status,
      code: err.response.data?.code,
      message: err.response.data?.message ?? 'Ocurrió un error con el servidor.',
    };
  }
  return {
    status: undefined,
    code: undefined,
    message: 'No se pudo conectar con el servidor.',
  };
}
