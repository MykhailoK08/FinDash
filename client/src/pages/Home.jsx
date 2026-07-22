import React from 'react';
import { Link } from 'react-router-dom';
import {
  MdAccountBalanceWallet,
  MdInsights,
  MdSavings,
  MdSecurity,
  MdArrowForward,
} from 'react-icons/md';

const features = [
  {
    icon: MdAccountBalanceWallet,
    title: 'Unified Accounts',
    desc: 'See every account balance and transaction in one clean dashboard.',
  },
  {
    icon: MdInsights,
    title: 'Smart Analytics',
    desc: 'Interactive charts reveal exactly where your money goes each month.',
  },
  {
    icon: MdSavings,
    title: 'Budgets & Goals',
    desc: 'Set spending limits and savings targets, then track progress visually.',
  },
  {
    icon: MdSecurity,
    title: 'Bank-Grade Security',
    desc: 'JWT authentication, hashed passwords, and rate-limited APIs by default.',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <nav className="border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold">
              F
            </div>
            <span className="font-semibold text-lg">FinDash</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary">
              Login
            </Link>
            <Link to="/register" className="btn-primary">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
        <span className="inline-block px-3 py-1 rounded-full bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 text-sm font-medium mb-5">
          Your money, finally organised
        </span>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6">
          The Personal Finance <span className="text-primary-600">Dashboard</span>
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-10">
          Track spending, manage budgets, and hit your savings goals — all in one secure, modern
          dashboard built for real financial clarity.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-6 py-3">
            Start for Free <MdArrowForward />
          </Link>
          <Link to="/login" className="btn-secondary text-base px-6 py-3">
            I have an account
          </Link>
        </div>
      </section>

      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card hover:shadow-md transition-shadow">
              <div className="h-11 w-11 rounded-xl bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-300 flex items-center justify-center mb-4">
                <Icon size={22} />
              </div>
              <h3 className="font-semibold mb-1.5">{title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="bg-white dark:bg-gray-900 border-y border-gray-100 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Built for clarity, designed to scale</h2>
          <p className="text-gray-600 dark:text-gray-300">
            FinDash starts with realistic demo banking data so you can explore every feature
            immediately, and its backend is architected so the same dashboard can later connect to
            live Open Banking data without any changes to what you see here.
          </p>
        </div>
      </section>

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500 dark:text-gray-400">
        <p>&copy; {new Date().getFullYear()} FinDash. Built for dissertation purposes.</p>
        <div className="flex gap-6">
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      </footer>
    </div>
  );
}
