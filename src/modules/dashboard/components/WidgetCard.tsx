'use client';

import type { DashboardWidget as DashboardWidgetType } from '../types';

interface WidgetCardProps {
  widget: DashboardWidgetType;
}

/**
 * WidgetCard - presentational component for dashboard widgets
 */
export const WidgetCard = ({ widget }: WidgetCardProps) => {
  const getTrendColor = () => {
    switch (widget.trend) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getTrendIcon = () => {
    switch (widget.trend) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      default:
        return '→';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
      <h3 className="text-sm font-medium text-gray-600 mb-2">{widget.title}</h3>
      <div className="flex items-baseline justify-between">
        <p className="text-3xl font-bold text-gray-900">{widget.value}</p>
        <span className={`text-sm font-medium ${getTrendColor()}`}>
          {getTrendIcon()} {Math.abs(widget.change)}%
        </span>
      </div>
    </div>
  );
};
