import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { updateProfile, changePassword } from '../../services/authService';

const CURRENCIES = ['GBP', 'USD', 'EUR', 'INR'];

export default function Settings() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const profileForm = useForm({
    defaultValues: { name: user?.name, email: user?.email, currency: user?.currency || 'GBP' },
  });
  const passwordForm = useForm();

  const onProfileSubmit = async (data) => {
    setSavingProfile(true);
    try {
      const res = await updateProfile(data);
      updateUser(res.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSavingProfile(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    setSavingPassword(true);
    try {
      await changePassword(data);
      toast.success('Password changed');
      passwordForm.reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Change failed');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <DashboardLayout title="Settings">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl">
        <div className="card">
          <h3 className="font-semibold mb-4">Profile</h3>
          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input-field" {...profileForm.register('name', { required: true })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input-field" {...profileForm.register('email', { required: true })} />
            </div>
            <div>
              <label className="label">Currency</label>
              <select className="input-field" {...profileForm.register('currency')}>
                {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary w-full">
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </div>

        <div className="space-y-6">
          <div className="card">
            <h3 className="font-semibold mb-4">Change Password</h3>
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
              <div>
                <label className="label">Current Password</label>
                <input type="password" className="input-field" {...passwordForm.register('currentPassword', { required: true })} />
              </div>
              <div>
                <label className="label">New Password</label>
                <input type="password" className="input-field" {...passwordForm.register('newPassword', { required: true, minLength: 6 })} />
              </div>
              <button type="submit" disabled={savingPassword} className="btn-primary w-full">
                {savingPassword ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">Appearance</h3>
            <div className="flex gap-3">
              <button
                onClick={() => setTheme('light')}
                className={`flex-1 py-2.5 rounded-xl border text-sm font-medium ${theme === 'light' ? 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-900/30' : 'border-gray-200 dark:border-gray-700'}`}
              >
                Light Mode
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`flex-1 py-2.5 rounded-xl border text-sm font-medium ${theme === 'dark' ? 'border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-900/30' : 'border-gray-200 dark:border-gray-700'}`}
              >
                Dark Mode
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
