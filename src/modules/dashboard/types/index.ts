// Dashboard module types
export interface DashboardMetrics {
  totalUsers: number;
  activeUsers: number;
  revenue: number;
  growth: number;
}

export interface DashboardWidget {
  id: string;
  title: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
}

export interface DashboardState {
  metrics: DashboardMetrics | null;
  widgets: DashboardWidget[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}
