import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { MdAdd, MdDelete, MdEdit, MdSavings } from 'react-icons/md';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ProgressBar from '../../components/ui/ProgressBar.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton.jsx';
import { getGoals, createGoal, updateGoal, deleteGoal } from '../../services/goalService';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';

export default function Goals() {
  const { user } = useAuth();
  const currency = user?.currency || 'GBP';
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchData = () => {
    setLoading(true);
    getGoals()
      .then((res) => setGoals(res.goals))
      .catch(() => toast.error('Could not load goals'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchData, []);

  const openCreate = () => {
    setEditing(null);
    reset({ goalName: '', targetAmount: '', savedAmount: 0, deadline: '' });
    setModalOpen(true);
  };

  const openEdit = (g) => {
    setEditing(g);
    reset({
      goalName: g.goalName,
      targetAmount: g.targetAmount,
      savedAmount: g.savedAmount,
      deadline: new Date(g.deadline).toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        targetAmount: parseFloat(data.targetAmount),
        savedAmount: parseFloat(data.savedAmount || 0),
      };
      if (editing) {
        await updateGoal(editing._id, payload);
        toast.success('Goal updated');
      } else {
        await createGoal(payload);
        toast.success('Goal created');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    try {
      await deleteGoal(id);
      toast.success('Goal deleted');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <DashboardLayout title="Savings Goals">
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-500 dark:text-gray-400 text-sm">Set targets and track your progress over time.</p>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <MdAdd size={18} /> New Goal
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : goals.length === 0 ? (
        <EmptyState icon={MdSavings} title="No savings goals yet" description="Create your first savings goal to start tracking progress." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {goals.map((g) => {
            const remaining = Math.max(g.targetAmount - g.savedAmount, 0);
            return (
              <div key={g._id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-semibold">{g.goalName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Due {formatDate(g.deadline)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(g)} className="text-gray-400 hover:text-primary-600">
                      <MdEdit size={18} />
                    </button>
                    <button onClick={() => handleDelete(g._id)} className="text-gray-400 hover:text-red-500">
                      <MdDelete size={18} />
                    </button>
                  </div>
                </div>
                <ProgressBar value={g.savedAmount} max={g.targetAmount} colorClass="bg-green-500" />
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-gray-500 dark:text-gray-400">
                    {formatCurrency(g.savedAmount, currency)} of {formatCurrency(g.targetAmount, currency)}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">{formatCurrency(remaining, currency)} left</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Goal' : 'New Goal'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Goal Name</label>
            <input className="input-field" placeholder="e.g. Emergency Fund" {...register('goalName', { required: 'Name required' })} />
            {errors.goalName && <p className="text-red-500 text-xs mt-1">{errors.goalName.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Target Amount</label>
              <input type="number" step="0.01" className="input-field" {...register('targetAmount', { required: 'Required', min: 0 })} />
            </div>
            <div>
              <label className="label">Saved Amount</label>
              <input type="number" step="0.01" className="input-field" {...register('savedAmount', { min: 0 })} />
            </div>
          </div>
          <div>
            <label className="label">Deadline</label>
            <input type="date" className="input-field" {...register('deadline', { required: 'Deadline required' })} />
            {errors.deadline && <p className="text-red-500 text-xs mt-1">{errors.deadline.message}</p>}
          </div>
          <button type="submit" className="btn-primary w-full">{editing ? 'Save Changes' : 'Create Goal'}</button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
