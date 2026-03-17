/**
 * Home Page - Thin page component following modular architecture
 * 
 * This demonstrates the core principle:
 * - app/ folder is THIN - only routing and layout
 * - All business logic lives in modules/
 * - Page only imports and renders containers from modules
 */
import { DashboardContainer } from '@/modules/dashboard';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <DashboardContainer />
      </div>
    </div>
  );
}
