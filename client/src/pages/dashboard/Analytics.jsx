import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import { CardSkeleton } from '../../components/ui/LoadingSkeleton.jsx';
import CategoryPieChart from '../../components/charts/CategoryPieChart.jsx';
import IncomeExpenseBarChart from '../../components/charts/IncomeExpenseBarChart.jsx';
import SpendingTrendChart from '../../components/charts/SpendingTrendChart.jsx';
import { getDashboardData } from '../../services/dashboardService';
import { getCategoryReport } from '../../services/reportService';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [categoryAllTime, setCategoryAllTime] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboardData(), getCategoryReport({})])
      .then(([dash, cat]) => {
        setData(dash);
        setCategoryAllTime(cat.breakdown.map((c) => ({ category: c._id, total: c.total })));
      })
      .catch(() => toast.error('Could not load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Analytics">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Analytics">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-3">Category Breakdown (this month)</h3>
          <CategoryPieChart data={data?.charts.categoryBreakdown} />
        </div>
        <div className="card">
          <h3 className="font-semibold mb-3">Income vs Expense (this month)</h3>
          <IncomeExpenseBarChart data={data?.charts.incomeVsExpense} />
        </div>
        <div className="card">
          <h3 className="font-semibold mb-3">Monthly Spending Trend (6 months)</h3>
          <SpendingTrendChart data={data?.charts.monthlyTrend} />
        </div>
        <div className="card">
          <h3 className="font-semibold mb-3">All-Time Category Spending</h3>
          <CategoryPieChart data={categoryAllTime} />
        </div>
      </div>
    </DashboardLayout>
  );
}
