import React from 'react';

export default function ProgressBar({ value = 0, max = 100, colorClass }) {
  const pct = Math.min(Math.max((value / (max || 1)) * 100, 0), 100);
  const color = colorClass || (pct >= 100 ? 'bg-red-500' : pct >= 80 ? 'bg-amber-500' : 'bg-primary-600');

  return (
    <div className="w-full h-2.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
      <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}
