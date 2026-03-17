'use client';

import type { DashboardMetrics } from '../types';
import { formatNumber, formatCurrency, formatPercentage } from '../utils/formatters';

interface MetricsPanelProps {
  metrics: DashboardMetrics;
}

/**
 * MetricsPanel - presentational component for dashboard metrics
 */
export const MetricsPanel = ({ metrics }: MetricsPanelProps) => {
  return (
    <div className="bg-linear-to-r from-blue-600 to-blue-800 rounded-lg shadow-lg p-8 text-white mb-6">
      <h2 className="text-2xl font-bold mb-6">Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <p className="text-blue-200 text-sm mb-1">Total Users</p>
          <p className="text-3xl font-bold">{formatNumber(metrics.totalUsers)}</p>
        </div>
        <div>
          <p className="text-blue-200 text-sm mb-1">Active Users</p>
          <p className="text-3xl font-bold">{formatNumber(metrics.activeUsers)}</p>
        </div>
        <div>
          <p className="text-blue-200 text-sm mb-1">Revenue</p>
          <p className="text-3xl font-bold">{formatCurrency(metrics.revenue)}</p>
        </div>
        <div>
          <p className="text-blue-200 text-sm mb-1">Growth</p>
          <p className="text-3xl font-bold">{formatPercentage(metrics.growth)}</p>
        </div>
      </div>
    </div>
  );
};
