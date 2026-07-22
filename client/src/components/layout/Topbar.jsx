import React from 'react';
import { MdMenu, MdLightMode, MdDarkMode } from 'react-icons/md';
import { useTheme } from '../../context/ThemeContext.jsx';

export default function Topbar({ title, onMenuClick }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="h-16 flex items-center justify-between px-4 sm:px-6 border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button className="lg:hidden text-gray-500" onClick={onMenuClick}>
          <MdMenu size={24} />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold">{title}</h1>
      </div>
      <button
        onClick={toggleTheme}
        className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300"
        aria-label="Toggle theme"
      >
        {theme === 'light' ? <MdDarkMode size={20} /> : <MdLightMode size={20} />}
      </button>
    </header>
  );
}
