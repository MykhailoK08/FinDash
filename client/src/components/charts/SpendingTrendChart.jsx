import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

export default function SpendingTrendChart({ data }) {
  const chartData = useMemo(() => {
    const map = {};
    (data || []).forEach((d) => {
      const month = d._id.month;
      if (!map[month]) map[month] = { month, income: 0, expense: 0 };
      map[month][d._id.type] = d.total;
    });
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
  }, [data]);

  if (chartData.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No trend data yet</div>;
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
        <XAxis dataKey="month" fontSize={12} />
        <YAxis fontSize={12} />
        <Tooltip />
        <Legend />
        <Area type="monotone" dataKey="income" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} />
        <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
