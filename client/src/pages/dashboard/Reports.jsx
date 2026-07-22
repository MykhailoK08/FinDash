import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { MdPrint, MdFileDownload } from 'react-icons/md';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import { getMonthlyReport, getYearlyReport } from '../../services/reportService';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatCurrency } from '../../utils/formatCurrency';

const monthName = (ym) => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
};

export default function Reports() {
  const { user } = useAuth();
  const currency = user?.currency || 'GBP';
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [year, setYear] = useState(new Date().getFullYear());
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [yearlyReport, setYearlyReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = () => {
    setLoading(true);
    Promise.all([getMonthlyReport(month), getYearlyReport(year)])
      .then(([m, y]) => {
        setMonthlyReport(m);
        setYearlyReport(y);
      })
      .catch(() => toast.error('Could not load reports'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchReports, [month, year]);

  const handlePrint = () => window.print();

  const handleDownloadCSV = () => {
    if (!monthlyReport) return;
    const rows = [
      ['Date', 'Description', 'Category', 'Amount', 'Type'],
      ...monthlyReport.transactions.map((t) => [
        new Date(t.date).toISOString().slice(0, 10),
        t.description,
        t.category,
        t.amount,
        t.type,
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `report-${month}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <DashboardLayout title="Reports">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
        <div className="flex gap-3">
          <input type="month" className="input-field w-auto" value={month} onChange={(e) => setMonth(e.target.value)} />
          <input type="number" className="input-field w-28" value={year} onChange={(e) => setYear(parseInt(e.target.value, 10))} />
        </div>
        <div className="flex gap-2">
          <button onClick={handleDownloadCSV} className="btn-secondary flex items-center gap-2">
            <MdFileDownload size={18} /> Download CSV
          </button>
          <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
            <MdPrint size={18} /> Print
          </button>
        </div>
      </div>

      {loading || !monthlyReport ? (
        <p className="text-gray-500">Loading reports...</p>
      ) : (
        <div className="space-y-6">
          <div className="card">
            <h3 className="font-semibold mb-4">Monthly Report — {monthName(month)}</h3>
            <div className="grid grid-cols-3 gap-4 mb-5">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Income</p>
                <p className="text-lg font-bold text-green-600">{formatCurrency(monthlyReport.income, currency)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Expense</p>
                <p className="text-lg font-bold text-red-500">{formatCurrency(monthlyReport.expense, currency)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Net</p>
                <p className="text-lg font-bold">{formatCurrency(monthlyReport.net, currency)}</p>
              </div>
            </div>
            <h4 className="text-sm font-semibold mb-2 text-gray-600 dark:text-gray-300">Category Breakdown</h4>
            <div className="space-y-2">
              {Object.entries(monthlyReport.byCategory).map(([cat, amt]) => (
                <div key={cat} className="flex justify-between text-sm py-1 border-b border-gray-50 dark:border-gray-800">
                  <span>{cat}</span>
                  <span className="font-medium">{formatCurrency(amt, currency)}</span>
                </div>
              ))}
              {Object.keys(monthlyReport.byCategory).length === 0 && (
                <p className="text-sm text-gray-400">No expenses this month</p>
              )}
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">Yearly Report — {year}</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-800">
                    <th className="py-2 pr-4">Month</th>
                    <th className="py-2 pr-4 text-right">Income</th>
                    <th className="py-2 text-right">Expense</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 12 }).map((_, i) => {
                    const monthNum = i + 1;
                    const income = yearlyReport?.monthly.find((m) => m._id.month === monthNum && m._id.type === 'income')?.total || 0;
                    const expense = yearlyReport?.monthly.find((m) => m._id.month === monthNum && m._id.type === 'expense')?.total || 0;
                    return (
                      <tr key={i} className="border-b border-gray-50 dark:border-gray-800">
                        <td className="py-2 pr-4">{new Date(year, i, 1).toLocaleDateString('en-GB', { month: 'long' })}</td>
                        <td className="py-2 pr-4 text-right text-green-600">{formatCurrency(income, currency)}</td>
                        <td className="py-2 text-right text-red-500">{formatCurrency(expense, currency)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
