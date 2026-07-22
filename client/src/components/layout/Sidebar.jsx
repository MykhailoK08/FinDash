import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  MdDashboard,
  MdAccountBalance,
  MdReceiptLong,
  MdPieChart,
  MdSavings,
  MdBarChart,
  MdDescription,
  MdSettings,
  MdLogout,
  MdClose,
} from 'react-icons/md';
import { useAuth } from '../../context/AuthContext.jsx';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: MdDashboard },
  { to: '/accounts', label: 'Accounts', icon: MdAccountBalance },
  { to: '/transactions', label: 'Transactions', icon: MdReceiptLong },
  { to: '/budget', label: 'Budget', icon: MdPieChart },
  { to: '/goals', label: 'Savings Goals', icon: MdSavings },
  { to: '/analytics', label: 'Analytics', icon: MdBarChart },
  { to: '/reports', label: 'Reports', icon: MdDescription },
  { to: '/settings', label: 'Settings', icon: MdSettings },
];

export default function Sidebar({ open, onClose }) {
  const { logout, user } = useAuth();

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed z-40 lg:static lg:z-auto top-0 left-0 h-full w-64 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold">
              F
            </div>
            <span className="font-semibold text-lg">FinDash</span>
          </div>
          <button className="lg:hidden text-gray-500" onClick={onClose}>
            <MdClose size={22} />
          </button>
        </div>

        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <p className="text-sm text-gray-500 dark:text-gray-400">Welcome back</p>
          <p className="font-semibold truncate">{user?.name}</p>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-100 dark:border-gray-800">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <MdLogout size={20} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
