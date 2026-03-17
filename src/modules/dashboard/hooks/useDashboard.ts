'use client';

import { useEffect } from 'react';
import { useDashboardStore } from '../stores/dashboard.store';

/**
 * Custom hook for dashboard functionality
 * Abstracts store logic and provides a clean API for components
 */
export const useDashboard = () => {
  const {
    metrics,
    widgets,
    isLoading,
    error,
    lastUpdated,
    fetchDashboardData,
    refreshData,
  } = useDashboardStore();

  // Auto-fetch on mount
  useEffect(() => {
    if (!metrics && !isLoading) {
      fetchDashboardData();
    }
  }, [metrics, isLoading, fetchDashboardData]);

  return {
    metrics,
    widgets,
    isLoading,
    error,
    lastUpdated,
    refresh: refreshData,
  };
};
