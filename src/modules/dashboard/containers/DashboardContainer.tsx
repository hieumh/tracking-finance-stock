'use client';

import { useDashboard } from '../hooks/useDashboard';
import { MetricsPanel } from '../components/MetricsPanel';
import { WidgetCard } from '../components/WidgetCard';
import { getRelativeTime } from '../utils/formatters';

/**
 * DashboardContainer - Smart component / orchestration layer
 * Connects hooks and stores to presentational components
 * This is what the app/page.tsx will import
 */
export const DashboardContainer = () => {
  const { metrics, widgets, isLoading, error, lastUpdated, refresh } = useDashboard();

  if (isLoading && !metrics) {
    return (
      <div className="flex items-center justify-center min-h-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-red-800 font-semibold mb-2">Error loading dashboard</h3>
        <p className="text-red-600">{error}</p>
        <button
          onClick={refresh}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!metrics) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          {lastUpdated && (
            <p className="text-sm text-gray-500 mt-1">
              Last updated {getRelativeTime(lastUpdated)}
            </p>
          )}
        </div>
        <button
          onClick={refresh}
          disabled={isLoading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Metrics Overview */}
      <MetricsPanel metrics={metrics} />

      {/* Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {widgets.map((widget) => (
          <WidgetCard key={widget.id} widget={widget} />
        ))}
      </div>
    </div>
  );
};
