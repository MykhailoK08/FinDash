import React from 'react';

export function CardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded mb-3" />
      <div className="h-6 w-32 bg-gray-200 dark:bg-gray-800 rounded" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 bg-gray-100 dark:bg-gray-800 rounded-xl" />
      ))}
    </div>
  );
}
