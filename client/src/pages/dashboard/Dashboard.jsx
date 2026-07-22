import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MdAccountBalanceWallet,
  MdTrendingUp,
  MdTrendingDown,
  MdSavings,
} from 'react-icons/md';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import StatCard from '../../components/ui/StatCard.jsx';
import ProgressBar from '../../components/ui/ProgressBar.jsx';
import { CardSkeleton, TableSkeleton } from '../../components/ui/LoadingSkeleton.jsx';
import CategoryPieChart from '../../components/charts/CategoryPieChart.jsx';
import SpendingTrendChart from '../../components/charts/SpendingTrendChart.jsx';
import { getDashboardData } from '../../services/dashboardService';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const currency = user?.currency || 'GBP';

  useEffect(() => {
    getDashboardData()
      .then((res) => setData(res))
      .catch(() => toast.error('Could not load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Dashboard">
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              label="Total Balance"
              value={formatCurrency(data?.summary.totalBalance, currency)}
              icon={MdAccountBalanceWallet}
              accent="primary"
            />
            <StatCard
              label="Monthly Income"
              value={formatCurrency(data?.summary.monthlyIncome, currency)}
              icon={MdTrendingUp}
              accent="green"
            />
            <StatCard
              label="Monthly Expenses"
              value={formatCurrency(data?.summary.monthlyExpense, currency)}
              icon={MdTrendingDown}
              accent="red"
            />
            <StatCard
              label="Current Savings"
              value={formatCurrency(data?.summary.currentSavings, currency)}
              icon={MdSavings}
              accent="amber"
            />
          </div>

          {(!data || data.recentTransactions?.length === 0) && (
            <div className="card mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <p className="font-semibold">No data yet</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Load demo bank data to populate your dashboard with realistic transactions.
                </p>
              </div>
              <Link to="/accounts" className="btn-primary whitespace-nowrap">
                Go to Accounts
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="card">
              <h3 className="font-semibold mb-3">Category Spending (this month)</h3>
              <CategoryPieChart data={data?.charts.categoryBreakdown} />
            </div>
            <div className="card">
              <h3 className="font-semibold mb-3">Monthly Spending Trend</h3>
              <SpendingTrendChart data={data?.charts.monthlyTrend} />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Recent Transactions</h3>
                <Link to="/transactions" className="text-sm text-primary-600 font-medium">
                  View all
                </Link>
              </div>
              {loading ? (
                <TableSkeleton />
              ) : data?.recentTransactions?.length ? (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {data.recentTransactions.map((t) => (
                    <div key={t._id} className="flex items-center justify-between py-3">
                      <div className="min-w-0">
                        <p className="font-medium truncate">{t.description}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDate(t.date)} · {t.category}
                        </p>
                      </div>
                      <p className={`font-semibold shrink-0 ${t.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                        {t.type === 'income' ? '+' : '-'}
                        {formatCurrency(t.amount, currency)}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400 py-6 text-center">No transactions yet</p>
              )}
            </div>

            <div className="space-y-6">
              <div className="card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">Budget Summary</h3>
                  <Link to="/budget" className="text-sm text-primary-600 font-medium">
                    Manage
                  </Link>
                </div>
                {data?.budgets?.length ? (
                  <div className="space-y-4">
                    {data.budgets.slice(0, 3).map((b) => (
                      <div key={b._id}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{b.category}</span>
                          <span className="text-gray-500 dark:text-gray-400">
                            {formatCurrency(b.spent, currency)} / {formatCurrency(b.budget, currency)}
                          </span>
                        </div>
                        <ProgressBar value={b.spent} max={b.budget} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400">No budgets set yet</p>
                )}
              </div>

              <div className="card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">Savings Goals</h3>
                  <Link to="/goals" className="text-sm text-primary-600 font-medium">
                    Manage
                  </Link>
                </div>
                {data?.goals?.length ? (
                  <div className="space-y-4">
                    {data.goals.map((g) => (
                      <div key={g._id}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{g.goalName}</span>
                          <span className="text-gray-500 dark:text-gray-400">
                            {formatCurrency(g.savedAmount, currency)} / {formatCurrency(g.targetAmount, currency)}
                          </span>
                        </div>
                        <ProgressBar value={g.savedAmount} max={g.targetAmount} colorClass="bg-green-500" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 dark:text-gray-400">No goals set yet</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
