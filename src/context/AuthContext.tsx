import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { INITIAL_USERS } from '../data/demoData';

interface AuthContextType {
  currentUser: User | null;
  activeRole: Role | null;
  isAuthenticated: boolean;
  isAdminPreviewing: boolean;
  login: (email: string, pass: string, rememberMe?: boolean) => { success: boolean; error?: string };
  signup: (userData: Omit<User, 'id' | 'status' | 'joinedDate'> & { password?: string }) => { success: boolean; error?: string };
  logout: () => void;
  switchRole: (role: Role) => void;
  demoLogin: (role: Role) => void;
  updateProfile: (updatedData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('uap_current_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return INITIAL_USERS[6]; // default to student Alex Morgan
      }
    }
    // Default to student Alex Morgan for instant live preview, or null if unauthenticated.
    // Setting default to Alex Morgan gives immediate rich preview while allowing one-click login/logout
    return INITIAL_USERS[6]; // Alex Morgan
  });

  const [activeRole, setActiveRole] = useState<Role | null>(() => {
    return currentUser ? currentUser.role : 'student';
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('uap_current_user', JSON.stringify(currentUser));
      setActiveRole(currentUser.role);
    } else {
      localStorage.removeItem('uap_current_user');
      setActiveRole(null);
    }
  }, [currentUser]);

  const login = (email: string, _pass: string, _rememberMe?: boolean) => {
    const trimmed = email.trim().toLowerCase();
    // Look up in users list
    const found = INITIAL_USERS.find((u) => u.email.toLowerCase() === trimmed);
    if (found) {
      if (found.status === 'inactive') {
        return { success: false, error: 'This account has been deactivated by the administrator.' };
      }
      setCurrentUser(found);
      setActiveRole(found.role);
      return { success: true };
    }

    // If not found in demo data, check if email indicates role
    if (trimmed.includes('admin')) {
      const admin = INITIAL_USERS[0];
      setCurrentUser(admin);
      setActiveRole('admin');
      return { success: true };
    }
    if (trimmed.includes('instructor') || trimmed.includes('prof') || trimmed.includes('dr')) {
      const inst = INITIAL_USERS[1];
      setCurrentUser(inst);
      setActiveRole('instructor');
      return { success: true };
    }

    // Default fallback to student Alex Morgan if valid email format
    if (trimmed.includes('@')) {
      const student = {
        ...INITIAL_USERS[6],
        email: trimmed,
        name: trimmed.split('@')[0].replace('.', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      };
      setCurrentUser(student);
      setActiveRole('student');
      return { success: true };
    }

    return { success: false, error: 'Invalid email address or credentials.' };
  };

  const signup = (userData: Omit<User, 'id' | 'status' | 'joinedDate'> & { password?: string }) => {
    const newUser: User = {
      id: `usr-custom-${Date.now()}`,
      name: userData.name,
      email: userData.email,
      role: userData.role,
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      department: userData.department || 'Computer Science',
      instituteCode: userData.instituteCode || 'UNIV-TECH-2025',
      status: 'active',
      phone: userData.phone || '+1 (555) 000-1122',
      joinedDate: new Date().toISOString().split('T')[0],
      studentId: userData.role === 'student' ? `STU-${Date.now().toString().slice(-4)}` : undefined,
      semester: userData.role === 'student' ? 'Semester 1' : undefined,
      cgpa: userData.role === 'student' ? 3.75 : undefined,
      designation: userData.role === 'instructor' ? 'Assistant Professor' : undefined,
    };

    setCurrentUser(newUser);
    setActiveRole(newUser.role);
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    setActiveRole(null);
    localStorage.removeItem('uap_current_user');
  };

  const switchRole = (newRole: Role) => {
    // Allows admin or quick testing to preview portal views
    setActiveRole(newRole);
  };

  const demoLogin = (role: Role) => {
    if (role === 'admin') {
      setCurrentUser(INITIAL_USERS[0]);
      setActiveRole('admin');
    } else if (role === 'instructor') {
      setCurrentUser(INITIAL_USERS[1]); // Dr. Sarah Jenkins
      setActiveRole('instructor');
    } else {
      setCurrentUser(INITIAL_USERS[6]); // Alex Morgan
      setActiveRole('student');
    }
  };

  const updateProfile = (updatedData: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updatedData };
    setCurrentUser(updated);
  };

  const isAdminPreviewing = (currentUser?.role === 'admin' && activeRole !== 'admin');

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        activeRole,
        isAuthenticated: !!currentUser,
        isAdminPreviewing,
        login,
        signup,
        logout,
        switchRole,
        demoLogin,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
