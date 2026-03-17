/**
 * Shared constants used across the application
 */

export const APP_NAME = 'Base Next.js App';
export const APP_VERSION = '1.0.0';

export const API_ROUTES = {
  DASHBOARD: '/api/dashboard',
  AUTH: '/api/auth',
  USER: '/api/user',
} as const;

export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  LOGIN: '/login',
  PROFILE: '/profile',
} as const;

export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
} as const;
