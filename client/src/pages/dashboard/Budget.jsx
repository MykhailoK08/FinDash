import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { MdAdd, MdDelete, MdEdit, MdPieChart, MdRefresh } from 'react-icons/md';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ProgressBar from '../../components/ui/ProgressBar.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton.jsx';
import { getBudgets, createBudget, updateBudget, deleteBudget, recalculateBudgets } from '../../services/budgetService';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatCurrency } from '../../utils/formatCurrency';

const CATEGORIES = [
  'Food', 'Shopping', 'Travel', 'Bills', 'Healthcare', 'Education', 'Entertainment', 'Investment', 'Other',
];

export default function Budget() {
  const { user } = useAuth();
  const currency = user?.currency || 'GBP';
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchData = () => {
    setLoading(true);
    getBudgets()
      .then((res) => setBudgets(res.budgets))
      .catch(() => toast.error('Could not load budgets'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  const openCreate = () => {
    setEditing(null);
    reset({ category: 'Food', budget: '' });
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    reset({ category: b.category, budget: b.budget });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await updateBudget(editing._id, { budget: parseFloat(data.budget) });
        toast.success('Budget updated');
      } else {
        await createBudget({ category: data.category, budget: parseFloat(data.budget) });
        toast.success('Budget created');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    try {
      await deleteBudget(id);
      toast.success('Budget deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleRecalculate = async () => {
    try {
      await recalculateBudgets();
      toast.success('Budgets recalculated from transactions');
      fetchData();
    } catch {
      toast.error('Recalculation failed');
    }
  };

  return (
    <DashboardLayout title="Budget">
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-500 dark:text-gray-400 text-sm">Set monthly limits per category and track your spending.</p>
        <div className="flex gap-2">
          <button onClick={handleRecalculate} className="btn-secondary flex items-center gap-2">
            <MdRefresh size={18} /> Recalculate
          </button>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <MdAdd size={18} /> New Budget
          </button>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : budgets.length === 0 ? (
        <EmptyState icon={MdPieChart} title="No budgets yet" description="Create a budget to start tracking your spending limits by category." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {budgets.map((b) => {
            const remaining = b.budget - b.spent;
            return (
              <div key={b._id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <p className="font-semibold">{b.category}</p>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(b)} className="text-gray-400 hover:text-primary-600">
                      <MdEdit size={18} />
                    </button>
                    <button onClick={() => handleDelete(b._id)} className="text-gray-400 hover:text-red-500">
                      <MdDelete size={18} />
                    </button>
                  </div>
                </div>
                <ProgressBar value={b.spent} max={b.budget} />
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-gray-500 dark:text-gray-400">
                    {formatCurrency(b.spent, currency)} of {formatCurrency(b.budget, currency)}
                  </span>
                  <span className={remaining < 0 ? 'text-red-500 font-medium' : 'text-gray-500 dark:text-gray-400'}>
                    {remaining < 0 ? 'Over by ' : ''}{formatCurrency(Math.abs(remaining), currency)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Budget' : 'New Budget'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Category</label>
            <select className="input-field" disabled={!!editing} {...register('category')}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Monthly Budget Amount</label>
            <input type="number" step="0.01" className="input-field" placeholder="0.00" {...register('budget', { required: 'Amount required', min: { value: 0, message: 'Must be positive' } })} />
            {errors.budget && <p className="text-red-500 text-xs mt-1">{errors.budget.message}</p>}
          </div>
          <button type="submit" className="btn-primary w-full">{editing ? 'Save Changes' : 'Create Budget'}</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
