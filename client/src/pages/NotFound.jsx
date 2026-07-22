import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 text-center">
      <p className="text-6xl font-extrabold text-primary-600 mb-3">404</p>
      <p className="text-lg font-semibold mb-2">Page not found</p>
      <p className="text-gray-500 dark:text-gray-400 mb-6">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary">Back Home</Link>
    </div>
  );
}
