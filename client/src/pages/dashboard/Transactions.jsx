import React, { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { MdAdd, MdEdit, MdDelete, MdFileDownload, MdSearch, MdReceiptLong } from 'react-icons/md';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import Modal from '../../components/ui/Modal.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton.jsx';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  exportTransactionsCSV,
} from '../../services/transactionService';
import { getAccounts } from '../../services/accountService';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';

const CATEGORIES = [
  'Salary', 'Food', 'Shopping', 'Travel', 'Bills', 'Healthcare', 'Education', 'Entertainment', 'Investment', 'Other',
];

export default function Transactions() {
  const { user } = useAuth();
  const currency = user?.currency || 'GBP';
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [filters, setFilters] = useState({
    search: '', category: '', type: '', sortBy: 'date', order: 'desc', page: 1, limit: 10,
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchData = useCallback(() => {
    setLoading(true);
    getTransactions(filters)
      .then((res) => {
        setTransactions(res.transactions);
        setPagination(res.pagination);
      })
      .catch(() => toast.error('Could not load transactions'))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    getAccounts().then((res) => setAccounts(res.accounts)).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditing(null);
    reset({ date: new Date().toISOString().slice(0, 10), type: 'expense', category: 'Other' });
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    reset({
      accountId: t.accountId?._id || t.accountId,
      date: new Date(t.date).toISOString().slice(0, 10),
      description: t.description,
      category: t.category,
      amount: t.amount,
      type: t.type,
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const payload = { ...data, amount: parseFloat(data.amount) };
      if (editing) {
        await updateTransaction(editing._id, payload);
        toast.success('Transaction updated');
      } else {
        await createTransaction(payload);
        toast.success('Transaction added');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      toast.success('Transaction deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleExport = async () => {
    try {
      const blob = await exportTransactionsCSV();
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'transactions.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      toast.error('Export failed');
    }
  };

  const toggleSort = (field) => {
    setFilters((f) => ({
      ...f,
      sortBy: field,
      order: f.sortBy === field && f.order === 'desc' ? 'asc' : 'desc',
      page: 1,
    }));
  };

  return (
    <DashboardLayout title="Transactions">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
        <div className="relative flex-1 max-w-md">
          <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            className="input-field pl-9"
            placeholder="Search description..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="input-field w-auto"
            value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, page: 1 }))}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            className="input-field w-auto"
            value={filters.type}
            onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value, page: 1 }))}
          >
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <button onClick={handleExport} className="btn-secondary flex items-center gap-2">
            <MdFileDownload size={18} /> Export
          </button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <MdAdd size={18} /> Add
          </button>
        </div>
      </div>

      <div className="card !p-0 overflow-hidden">
        {loading ? (
          <div className="p-5">
            <TableSkeleton rows={6} />
          </div>
        ) : transactions.length === 0 ? (
          <EmptyState icon={MdReceiptLong} title="No transactions found" description="Try adjusting your filters or add a new transaction." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800 text-left text-gray-500 dark:text-gray-400">
                    <th className="py-3 px-4 cursor-pointer" onClick={() => toggleSort('date')}>Date</th>
                    <th className="py-3 px-4 cursor-pointer" onClick={() => toggleSort('description')}>Description</th>
                    <th className="py-3 px-4 cursor-pointer" onClick={() => toggleSort('category')}>Category</th>
                    <th className="py-3 px-4 text-right cursor-pointer" onClick={() => toggleSort('amount')}>Amount</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {transactions.map((t) => (
                    <tr key={t._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="py-3 px-4 whitespace-nowrap">{formatDate(t.date)}</td>
                      <td className="py-3 px-4">{t.description}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-xs">{t.category}</span>
                      </td>
                      <td className={`py-3 px-4 text-right font-medium whitespace-nowrap ${t.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount, currency)}
                      </td>
                      <td className="py-3 px-4 capitalize">{t.type}</td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => openEdit(t)} className="text-gray-400 hover:text-primary-600">
                            <MdEdit size={18} />
                          </button>
                          <button onClick={() => handleDelete(t._id)} className="text-gray-400 hover:text-red-500">
                            <MdDelete size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800 text-sm">
              <span className="text-gray-500 dark:text-gray-400">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div className="flex gap-2">
                <button
                  disabled={filters.page <= 1}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                  className="btn-secondary !px-3 !py-1.5 disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  disabled={filters.page >= pagination.totalPages}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                  className="btn-secondary !px-3 !py-1.5 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Transaction' : 'Add Transaction'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Account</label>
            <select className="input-field" {...register('accountId', { required: 'Account required' })}>
              <option value="">Select account</option>
              {accounts.map((a) => (
                <option key={a._id} value={a._id}>{a.bankName} ({a.accountType})</option>
              ))}
            </select>
            {errors.accountId && <p className="text-red-500 text-xs mt-1">{errors.accountId.message}</p>}
          </div>
          <div>
            <label className="label">Date</label>
            <input type="date" className="input-field" {...register('date', { required: true })} />
          </div>
          <div>
            <label className="label">Description</label>
            <input className="input-field" placeholder="e.g. Tesco Superstore" {...register('description', { required: 'Description required' })} />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Category</label>
              <select className="input-field" {...register('category')}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Type</label>
              <select className="input-field" {...register('type')}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Amount</label>
            <input type="number" step="0.01" className="input-field" placeholder="0.00" {...register('amount', { required: 'Amount required', min: { value: 0.01, message: 'Must be greater than 0' } })} />
            {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount.message}</p>}
          </div>
          <button type="submit" className="btn-primary w-full">{editing ? 'Save Changes' : 'Add Transaction'}</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
