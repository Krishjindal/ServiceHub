import React from 'react';

interface LoaderProps {
  fullPage?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Loader: React.FC<LoaderProps> = ({ fullPage = false, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-10 h-10 border-4',
    lg: 'w-16 h-16 border-4',
  };

  const containerClasses = fullPage
    ? 'fixed inset-0 z-50 flex items-center justify-center bg-slate-50/80 dark:bg-[#0b0f19]/80 backdrop-blur-sm'
    : 'flex items-center justify-center py-8 w-full';

  return (
    <div className={containerClasses}>
      <div className="relative">
        <div
          className={`${sizeClasses[size]} border-slate-200 dark:border-slate-800 rounded-full animate-spin`}
        ></div>
        <div
          className={`${sizeClasses[size]} border-t-blue-600 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin absolute inset-0`}
        ></div>
      </div>
    </div>
  );
};
export default Loader;
