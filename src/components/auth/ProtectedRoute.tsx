import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';

interface ProtectedRouteProps {
  allowedRoles: Role[];
  children: React.ReactElement;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { currentUser, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Admin has permission to access student, instructor, and admin routes
  const hasAccess =
    currentUser.role === 'admin' || allowedRoles.includes(currentUser.role);

  if (!hasAccess) {
    // Redirect students and instructors to their own dashboards if unauthorized
    if (currentUser.role === 'student') {
      return <Navigate to="/student-dashboard" replace />;
    }
    if (currentUser.role === 'instructor') {
      return <Navigate to="/instructor-dashboard" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return children;
};
