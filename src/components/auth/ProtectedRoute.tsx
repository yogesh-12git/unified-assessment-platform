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

  // Access check:
  // - Students can ONLY access student routes
  // - Instructors can ONLY access instructor routes (and shared routes)
  // - Only an authenticated Admin may preview/access permitted Student and Instructor sections
  // - Admin role switching never changes actual authenticated user's role or permissions
  const hasAccess =
    allowedRoles.includes(currentUser.role) ||
    (currentUser.role === 'admin' && (allowedRoles.includes('student') || allowedRoles.includes('instructor')));

  if (!hasAccess) {
    // Redirect unauthorized user to their own role's primary dashboard:
    if (currentUser.role === 'student') {
      return <Navigate to="/student-dashboard" replace />;
    }
    if (currentUser.role === 'instructor') {
      return <Navigate to="/instructor-dashboard" replace />;
    }
    if (currentUser.role === 'admin') {
      return <Navigate to="/admin-dashboard" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  return children;
};
