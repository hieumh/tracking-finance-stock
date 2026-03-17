/**
 * API Helper - Functional programming wrapper around fetch
 * Handles errors, logging, retries, and provides a clean API
 */

// ============================================================================
// Types
// ============================================================================

export interface ApiConfig {
  baseURL?: string;
  timeout?: number;
  headers?: HeadersInit;
  retries?: number;
  retryDelay?: number;
}

export interface RequestConfig extends Omit<RequestInit, 'body'> {
  timeout?: number;
  retries?: number;
  retryDelay?: number;
  params?: Record<string, string | number | boolean>;
  data?: unknown;
}

export interface ApiError {
  message: string;
  status?: number;
  statusText?: string;
  url?: string;
  method?: string;
  timestamp: string;
  response?: unknown;
}

export interface ApiResponse<T = unknown> {
  data: T;
  status: number;
  statusText: string;
  headers: Headers;
}

// ============================================================================
// Default Configuration
// ============================================================================

const DEFAULT_CONFIG: Required<ApiConfig> = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || '',
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
  retries: 3,
  retryDelay: 1000, // 1 second
};

// ============================================================================
// Error Handling & Logging
// ============================================================================

/**
 * Log error with all details
 */
const logError = (error: ApiError): void => {
  console.group('🚨 API Error');
  console.error('Message:', error.message);
  console.error('Status:', error.status);
  console.error('Status Text:', error.statusText);
  console.error('URL:', error.url);
  console.error('Method:', error.method);
  console.error('Timestamp:', error.timestamp);
  if (error.response) {
    console.error('Response:', error.response);
  }
  console.groupEnd();
};

/**
 * Log request details
 */
const logRequest = (method: string, url: string, config?: RequestConfig): void => {
  if (process.env.NODE_ENV === 'development') {
    console.group(`📤 API Request: ${method.toUpperCase()} ${url}`);
    console.log('URL:', url);
    console.log('Method:', method);
    if (config?.params) console.log('Params:', config.params);
    if (config?.data) console.log('Data:', config.data);
    if (config?.headers) console.log('Headers:', config.headers);
    console.groupEnd();
  }
};

/**
 * Log response details
 */
const logResponse = <T>(response: ApiResponse<T>): void => {
  if (process.env.NODE_ENV === 'development') {
    console.group(`📥 API Response: ${response.status}`);
    console.log('Status:', response.status);
    console.log('Status Text:', response.statusText);
    console.log('Data:', response.data);
    console.groupEnd();
  }
};

/**
 * Create API error object
 */
const createApiError = (
  message: string,
  status?: number,
  statusText?: string,
  url?: string,
  method?: string,
  response?: unknown
): ApiError => ({
  message,
  status,
  statusText,
  url,
  method,
  timestamp: new Date().toISOString(),
  response,
});

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Build URL with query parameters
 */
const buildURL = (baseURL: string, endpoint: string, params?: Record<string, string | number | boolean>): string => {
  const url = new URL(endpoint, baseURL || window.location.origin);
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });
  }
  
  return url.toString();
};

/**
 * Merge headers
 */
const mergeHeaders = (defaultHeaders: HeadersInit, customHeaders?: HeadersInit): Headers => {
  const headers = new Headers(defaultHeaders);
  
  if (customHeaders) {
    const custom = new Headers(customHeaders);
    custom.forEach((value, key) => {
      headers.set(key, value);
    });
  }
  
  return headers;
};

/**
 * Sleep utility for retry delay
 */
const sleep = (ms: number): Promise<void> => 
  new Promise(resolve => setTimeout(resolve, ms));

/**
 * Check if error is retryable
 */
const isRetryableError = (status?: number): boolean => {
  if (!status) return true; // Network errors are retryable
  return status >= 500 || status === 408 || status === 429;
};

// ============================================================================
// Core Fetch Wrapper
// ============================================================================

/**
 * Fetch with timeout
 */
const fetchWithTimeout = async (
  url: string,
  config: RequestInit,
  timeout: number
): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...config,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw createApiError(
        `Request timeout after ${timeout}ms`,
        408,
        'Request Timeout',
        url,
        config.method
      );
    }
    throw error;
  }
};

/**
 * Parse response based on content type
 */
const parseResponse = async <T>(response: Response): Promise<T> => {
  const contentType = response.headers.get('content-type');
  
  if (!contentType) {
    return undefined as T;
  }
  
  if (contentType.includes('application/json')) {
    return response.json() as Promise<T>;
  }
  
  if (contentType.includes('text/')) {
    return response.text() as Promise<T>;
  }
  
  if (contentType.includes('application/octet-stream')) {
    return response.blob() as Promise<T>;
  }
  
  return response.text() as Promise<T>;
};

/**
 * Make HTTP request with retries
 */
const makeRequest = async <T>(
  method: string,
  url: string,
  config: RequestConfig = {},
  apiConfig: ApiConfig,
  attempt = 1
): Promise<ApiResponse<T>> => {
  const maxRetries = config.retries ?? apiConfig.retries ?? DEFAULT_CONFIG.retries;
  const retryDelay = config.retryDelay ?? apiConfig.retryDelay ?? DEFAULT_CONFIG.retryDelay;
  const timeout = config.timeout ?? apiConfig.timeout ?? DEFAULT_CONFIG.timeout;

  try {
    // Build full URL with params
    const fullURL = buildURL(
      apiConfig.baseURL || DEFAULT_CONFIG.baseURL,
      url,
      config.params
    );

    // Merge headers
    const headers = mergeHeaders(
      apiConfig.headers || DEFAULT_CONFIG.headers,
      config.headers
    );

    // Prepare request config
    const requestConfig: RequestInit = {
      method,
      headers,
      ...config,
      body: config.data ? JSON.stringify(config.data) : undefined,
    };

    // Log request
    logRequest(method, fullURL, config);

    // Make fetch request with timeout
    const response = await fetchWithTimeout(fullURL, requestConfig, timeout);

    // Parse response body
    const data = await parseResponse<T>(response);

    // Handle HTTP errors
    if (!response.ok) {
      const error = createApiError(
        `HTTP Error: ${response.status} ${response.statusText}`,
        response.status,
        response.statusText,
        fullURL,
        method,
        data
      );
      
      logError(error);

      // Retry if error is retryable and we have attempts left
      if (isRetryableError(response.status) && attempt < maxRetries) {
        console.warn(`🔄 Retrying request (${attempt}/${maxRetries})...`);
        await sleep(retryDelay * attempt); // Exponential backoff
        return makeRequest<T>(method, url, config, apiConfig, attempt + 1);
      }

      throw error;
    }

    // Build successful response
    const apiResponse: ApiResponse<T> = {
      data,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    };

    // Log response
    logResponse(apiResponse);

    return apiResponse;

  } catch (error) {
    // Handle network errors
    if (error instanceof Error && !('status' in error)) {
      const networkError = createApiError(
        `Network Error: ${error.message}`,
        undefined,
        undefined,
        url,
        method
      );
      
      logError(networkError);

      // Retry network errors
      if (attempt < maxRetries) {
        console.warn(`🔄 Retrying request (${attempt}/${maxRetries})...`);
        await sleep(retryDelay * attempt);
        return makeRequest<T>(method, url, config, apiConfig, attempt + 1);
      }

      throw networkError;
    }

    // Re-throw API errors
    throw error;
  }
};

// ============================================================================
// API Factory
// ============================================================================

/**
 * Create API instance with configuration
 */
export const createApi = (config: ApiConfig = {}) => {
  const apiConfig = { ...DEFAULT_CONFIG, ...config };

  return {
    /**
     * GET request
     */
    get: <T = unknown>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> =>
      makeRequest<T>('GET', url, config, apiConfig),

    /**
     * POST request
     */
    post: <T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> =>
      makeRequest<T>('POST', url, { ...config, data }, apiConfig),

    /**
     * PUT request
     */
    put: <T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> =>
      makeRequest<T>('PUT', url, { ...config, data }, apiConfig),

    /**
     * PATCH request
     */
    patch: <T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> =>
      makeRequest<T>('PATCH', url, { ...config, data }, apiConfig),

    /**
     * DELETE request
     */
    delete: <T = unknown>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> =>
      makeRequest<T>('DELETE', url, config, apiConfig),

    /**
     * Update configuration
     */
    setConfig: (newConfig: Partial<ApiConfig>) => {
      Object.assign(apiConfig, newConfig);
    },

    /**
     * Get current configuration
     */
    getConfig: () => ({ ...apiConfig }),
  };
};

// ============================================================================
// Default API Instance
// ============================================================================

/**
 * Default API instance
 */
export const api = createApi();

// ============================================================================
// Convenience Functions
// ============================================================================

/**
 * GET request
 */
export const get = <T = unknown>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> =>
  api.get<T>(url, config);

/**
 * POST request
 */
export const post = <T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> =>
  api.post<T>(url, data, config);

/**
 * PUT request
 */
export const put = <T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> =>
  api.put<T>(url, data, config);

/**
 * PATCH request
 */
export const patch = <T = unknown>(url: string, data?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> =>
  api.patch<T>(url, data, config);

/**
 * DELETE request
 */
export const del = <T = unknown>(url: string, config?: RequestConfig): Promise<ApiResponse<T>> =>
  api.delete<T>(url, config);

