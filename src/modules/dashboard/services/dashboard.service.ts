import { api } from '@/shared/helpers/api.helper';
import { DashboardMetrics, DashboardWidget } from '../types';

/**
 * Dashboard service - handles all API calls for dashboard data
 * Uses the API helper for consistent error handling and logging
 */
export class DashboardService {
  /**
   * Fetch dashboard metrics
   * In production, replace with: api.get<DashboardMetrics>('/dashboard/metrics')
   */
  static async getMetrics(): Promise<DashboardMetrics> {
    // Simulate API call for demo purposes
    // In production, use:
    // const response = await api.get<DashboardMetrics>('/dashboard/metrics');
    // return response.data;
    
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    return {
      totalUsers: 12543,
      activeUsers: 8234,
      revenue: 543210,
      growth: 12.5,
    };
  }

  /**
   * Fetch dashboard widgets
   * In production, replace with: api.get<DashboardWidget[]>('/dashboard/widgets')
   */
  static async getWidgets(): Promise<DashboardWidget[]> {
    // Simulate API call for demo purposes
    // In production, use:
    // const response = await api.get<DashboardWidget[]>('/dashboard/widgets');
    // return response.data;
    
    await new Promise((resolve) => setTimeout(resolve, 800));
    
    return [
      {
        id: '1',
        title: 'Total Revenue',
        value: '$543,210',
        change: 12.5,
        trend: 'up',
      },
      {
        id: '2',
        title: 'Active Users',
        value: 8234,
        change: 8.2,
        trend: 'up',
      },
      {
        id: '3',
        title: 'Conversion Rate',
        value: '3.24%',
        change: -2.1,
        trend: 'down',
      },
      {
        id: '4',
        title: 'Avg. Session',
        value: '4m 32s',
        change: 0,
        trend: 'neutral',
      },
    ];
  }

  /**
   * Refresh all dashboard data
   * In production, could be a single endpoint:
   * api.get('/dashboard/refresh')
   */
  static async refreshDashboard() {
    try {
      const [metrics, widgets] = await Promise.all([
        this.getMetrics(),
        this.getWidgets(),
      ]);

      return { metrics, widgets };
    } catch (error) {
      // Error is already logged by api.helper
      console.error('Dashboard refresh failed');
      throw error;
    }
  }

  /**
   * Example of real API usage (commented out for demo)
   */
  // static async getMetricsFromAPI(): Promise<DashboardMetrics> {
  //   const response = await api.get<DashboardMetrics>('/dashboard/metrics', {
  //     params: { period: '30d' },
  //     timeout: 5000,
  //   });
  //   return response.data;
  // }
}
