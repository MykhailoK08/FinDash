import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { MdAccountBalance, MdDownload, MdDelete } from 'react-icons/md';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton.jsx';
import { getAccounts, deleteAccount } from '../../services/accountService';
import { importDemoBankData } from '../../services/bankService';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatCurrency } from '../../utils/formatCurrency';

export default function Accounts() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const currency = user?.currency || 'GBP';

  const fetchAccounts = () => {
    setLoading(true);
    getAccounts()
      .then((res) => setAccounts(res.accounts))
      .catch(() => toast.error('Could not load accounts'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchAccounts, []);

  const handleImport = async () => {
    setImporting(true);
    try {
      const res = await importDemoBankData();
      toast.success(
        `Imported ${res.accountsCreated} accounts and ${res.transactionsCreated} transactions`
      );
      fetchAccounts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this account? This will not delete its transactions.')) return;
    try {
      await deleteAccount(id);
      toast.success('Account deleted');
      setAccounts((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <DashboardLayout title="Accounts">
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          Connected accounts feed your transactions, budgets, and analytics.
        </p>
        <button onClick={handleImport} disabled={importing} className="btn-primary flex items-center gap-2">
          <MdDownload size={18} />
          {importing ? 'Loading...' : 'Load Demo Bank Data'}
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={3} />
      ) : accounts.length === 0 ? (
        <EmptyState
          icon={MdAccountBalance}
          title="No accounts connected"
          description='Click "Load Demo Bank Data" to import realistic sample accounts and transactions to explore the dashboard.'
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {accounts.map((acc) => (
            <div key={acc._id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="h-11 w-11 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-300 flex items-center justify-center">
                  <MdAccountBalance size={22} />
                </div>
                <button
                  onClick={() => handleDelete(acc._id)}
                  className="text-gray-300 hover:text-red-500 transition-colors"
                >
                  <MdDelete size={20} />
                </button>
              </div>
              <p className="font-semibold">{acc.bankName}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                {acc.accountType} · {acc.accountNumber}
              </p>
              <p className="text-2xl font-bold">{formatCurrency(acc.balance, acc.currency || currency)}</p>
              <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                {acc.source === 'truelayer' ? 'Live (TrueLayer)' : 'Demo Data'}
              </span>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
