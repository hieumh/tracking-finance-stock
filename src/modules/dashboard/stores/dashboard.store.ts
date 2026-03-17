import { create } from 'zustand';
import { DashboardState } from '../types';
import { DashboardService } from '../services/dashboard.service';

/**
 * Dashboard store - module-scoped Zustand store
 * Handles state management for the dashboard module
 */
interface DashboardStore extends DashboardState {
  // Actions
  fetchDashboardData: () => Promise<void>;
  refreshData: () => Promise<void>;
  reset: () => void;
}

const initialState: DashboardState = {
  metrics: null,
  widgets: [],
  isLoading: false,
  error: null,
  lastUpdated: null,
};

export const useDashboardStore = create<DashboardStore>((set, get) => ({
  ...initialState,

  /**
   * Fetch all dashboard data
   */
  fetchDashboardData: async () => {
    // Prevent multiple simultaneous fetches
    if (get().isLoading) return;

    set({ isLoading: true, error: null });

    try {
      const { metrics, widgets } = await DashboardService.refreshDashboard();
      
      set({
        metrics,
        widgets,
        isLoading: false,
        lastUpdated: new Date(),
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch dashboard data',
      });
    }
  },

  /**
   * Refresh dashboard data
   */
  refreshData: async () => {
    await get().fetchDashboardData();
  },

  /**
   * Reset store to initial state
   */
  reset: () => {
    set(initialState);
  },
}));
