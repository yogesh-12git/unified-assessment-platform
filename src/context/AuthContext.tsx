import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { INITIAL_USERS } from '../data/demoData';

interface AuthContextType {
  currentUser: User | null;
  activeRole: Role | null;
  isAuthenticated: boolean;
  isAdminPreviewing: boolean;
  login: (email: string, pass: string, rememberMe?: boolean) => { success: boolean; error?: string; user?: User };
  signup: (userData: Omit<User, 'id' | 'status' | 'joinedDate'> & { password?: string }) => { success: boolean; error?: string };
  logout: () => void;
  switchRole: (role: Role) => void;
  updateProfile: (updatedData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Valid credentials mapping for demo / predefined institutional accounts
const VALID_CREDENTIALS: Record<string, string> = {
  'student@university.edu': 'password123',
  'instructor@university.edu': 'password123',
  'admin@university.edu': 'password123',
  'alex.morgan@unified.edu': 'password123',
  's.jenkins@unified.edu': 'password123',
  'admin@unified.edu': 'password123',
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Never automatically log in a user on page load. Only restore if an explicit authenticated session was saved in localStorage.
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('uap_current_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id && parsed.role) {
          return parsed;
        }
      } catch {
        return null;
      }
    }
    return null;
  });

  const [activeRole, setActiveRole] = useState<Role | null>(() => {
    const saved = localStorage.getItem('uap_current_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed?.role || null;
      } catch {
        return null;
      }
    }
    return null;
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

  const login = (email: string, pass: string, _rememberMe?: boolean) => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPass = pass.trim();

    if (!trimmedEmail || !trimmedPass) {
      return { success: false, error: 'Invalid email or password.' };
    }

    // 1. Check custom registered users from localStorage
    let customUsers: Array<{ user: User; password?: string }> = [];
    try {
      const savedCustom = localStorage.getItem('uap_custom_users');
      if (savedCustom) customUsers = JSON.parse(savedCustom);
    } catch {
      customUsers = [];
    }

    const customMatch = customUsers.find((item) => item.user.email.toLowerCase() === trimmedEmail);
    if (customMatch) {
      const expectedPass = customMatch.password || 'password123';
      if (trimmedPass !== expectedPass) {
        return { success: false, error: 'Invalid email or password.' };
      }
      if (customMatch.user.status === 'inactive') {
        return { success: false, error: 'This account has been deactivated by the administrator.' };
      }
      setCurrentUser(customMatch.user);
      setActiveRole(customMatch.user.role);
      return { success: true, user: customMatch.user };
    }

    // 2. Check predefined demo users
    let foundUser: User | undefined;

    if (trimmedEmail === 'student@university.edu' || trimmedEmail === 'alex.morgan@unified.edu') {
      foundUser = INITIAL_USERS.find((u) => u.id === 'usr-stu-1') || {
        ...INITIAL_USERS[6],
        email: 'student@university.edu',
      };
    } else if (trimmedEmail === 'instructor@university.edu' || trimmedEmail === 's.jenkins@unified.edu') {
      foundUser = INITIAL_USERS.find((u) => u.id === 'usr-inst-1') || {
        ...INITIAL_USERS[1],
        email: 'instructor@university.edu',
      };
    } else if (trimmedEmail === 'admin@university.edu' || trimmedEmail === 'admin@unified.edu') {
      foundUser = INITIAL_USERS.find((u) => u.id === 'usr-admin-1') || {
        ...INITIAL_USERS[0],
        email: 'admin@university.edu',
      };
    } else {
      // Look up in INITIAL_USERS list directly
      foundUser = INITIAL_USERS.find((u) => u.email.toLowerCase() === trimmedEmail);
    }

    // Unknown email -> reject login!
    // Never authenticate based only on whether email contains "admin", "instructor", or "@".
    if (!foundUser) {
      return { success: false, error: 'Invalid email or password.' };
    }

    // Check password
    const expectedPass = VALID_CREDENTIALS[trimmedEmail] || 'password123';
    if (trimmedPass !== expectedPass) {
      return { success: false, error: 'Invalid email or password.' };
    }

    if (foundUser.status === 'inactive') {
      return { success: false, error: 'This account has been deactivated by the administrator.' };
    }

    setCurrentUser(foundUser);
    setActiveRole(foundUser.role);
    return { success: true, user: foundUser };
  };

  const signup = (userData: Omit<User, 'id' | 'status' | 'joinedDate'> & { password?: string }) => {
    const newUser: User = {
      id: `usr-custom-${Date.now()}`,
      name: userData.name,
      email: userData.email.toLowerCase(),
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

    try {
      const savedCustom = localStorage.getItem('uap_custom_users');
      const customList = savedCustom ? JSON.parse(savedCustom) : [];
      customList.push({ user: newUser, password: userData.password || 'password123' });
      localStorage.setItem('uap_custom_users', JSON.stringify(customList));
    } catch (e) {
      console.error(e);
    }

    setCurrentUser(newUser);
    setActiveRole(newUser.role);
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    setActiveRole(null);
    localStorage.removeItem('uap_current_user');
    sessionStorage.clear();
  };

  // Only an authenticated Admin may preview permitted Student and Instructor sections.
  // Admin role switching must never change the actual authenticated user's role or permissions.
  const switchRole = (newRole: Role) => {
    if (currentUser?.role === 'admin') {
      setActiveRole(newRole);
    }
  };

  const isAdminPreviewing = currentUser?.role === 'admin' && activeRole !== null && activeRole !== 'admin';

  const updateProfile = (updatedData: Partial<User>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updatedData };
    setCurrentUser(updated);
  };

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
