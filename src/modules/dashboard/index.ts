/**
 * Dashboard Module - Public API
 * 
 * This is the ONLY file that should be imported from outside the module
 * Controls what's exposed and what remains internal
 */

// Containers (primary exports for app/ to consume)
export { DashboardContainer } from './containers/DashboardContainer';

// Types (if needed by consumers)
export type {
  DashboardMetrics,
  DashboardWidget,
  DashboardState,
} from './types';

// Hooks (optional - if you want to allow direct hook usage)
export { useDashboard } from './hooks/useDashboard';

// Store (rarely exported - prefer going through hooks)
// export { useDashboardStore } from './stores/dashboard.store';
