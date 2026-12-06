import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { EmployeePermissions, UserRole } from '../types';

interface ProtectedRouteProps {
  allowedRole: UserRole;
  requiredEmployeePermission?: keyof EmployeePermissions;
  children: React.ReactNode;
}

export function ProtectedRoute({
  allowedRole,
  requiredEmployeePermission,
  children,
}: ProtectedRouteProps) {
  const { auth, db } = useStore();
  const location = useLocation();

  if (!auth) {
    const loginPath =
      allowedRole === 'admin'
        ? '/admin/login'
        : allowedRole === 'employee'
        ? '/employee/login'
        : '/login';
    return <Navigate to={loginPath} state={{ from: location.pathname }} replace />;
  }

  if (auth.role !== allowedRole) {
    return <Navigate to="/unauthorized" replace />;
  }

  if (allowedRole === 'employee' && requiredEmployeePermission) {
    const emp = db.employees.find((e) => e.id === auth.userId);
    if (!emp || emp.status !== 'Active' || !emp.permissions[requiredEmployeePermission]) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <>{children}</>;
}
