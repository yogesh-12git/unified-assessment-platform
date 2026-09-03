import React from 'react';

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs animate-pulse"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
            <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
          </div>
          <div className="h-5 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-md mb-2"></div>
          <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-md mb-4"></div>
          <div className="h-9 w-full bg-slate-200 dark:bg-slate-800 rounded-xl mt-4"></div>
        </div>
      ))}
    </div>
  );
};

export const TableRowSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="w-full divide-y divide-slate-100 dark:divide-slate-800">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="py-4 px-6 flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800"></div>
            <div>
              <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-md mb-1.5"></div>
              <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
            </div>
          </div>
          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
          <div className="h-6 w-16 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
          <div className="h-8 w-20 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        </div>
      ))}
    </div>
  );
};
