import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { session, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-teal-600 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-slate-500 animate-pulse text-sm">Loading session...</p>
        </div>
      </div>
    );
  }

  // Redirect to Home if not logged in
  if (!session) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Redirect if role is unauthorized
  if (allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
    const fallback = session.role === 'admin' ? '/admin' : '/guard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
