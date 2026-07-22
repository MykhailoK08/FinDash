import React from 'react';

export default function StatCard({ label, value, icon: Icon, trend, trendUp, accent = 'primary' }) {
  const accentMap = {
    primary: 'bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-300',
    green: 'bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-300',
    red: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300',
  };

  return (
    <div className="card flex items-center gap-4 hover:shadow-md transition-shadow">
      {Icon && (
        <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${accentMap[accent]}`}>
          <Icon size={22} />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-xl font-bold truncate">{value}</p>
        {trend && (
          <p className={`text-xs font-medium ${trendUp ? 'text-green-600' : 'text-red-500'}`}>{trend}</p>
        )}
      </div>
    </div>
  );
}
