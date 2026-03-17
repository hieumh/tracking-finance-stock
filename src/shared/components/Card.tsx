'use client';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

/**
 * Shared Card component - reusable across all modules
 */
export const Card = ({ children, className = '', title }: CardProps) => {
  return (
    <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4 text-gray-900">{title}</h3>}
      {children}
    </div>
  );
};
