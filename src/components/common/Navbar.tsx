import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Bell,
  Sun,
  Moon,
  LogOut,
  User as UserIcon,
  Check,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  Layers,
  Menu,
  Search,
  ArrowLeft,
} from 'lucide-react';
import { Role } from '../../types';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { currentUser, activeRole, switchRole, logout } = useAuth();
  const { notifications, markNotificationAsRead } = useData();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Unread notifications for current role/user
  const unreadCount = notifications.filter((n) => {
    if (n.read) return false;
    if (n.targetRole === 'all') return true;
    if (activeRole === 'student' && n.targetRole === 'students') return true;
    if (activeRole === 'instructor' && n.targetRole === 'instructors') return true;
    if (n.targetUserId && n.targetUserId === currentUser?.id) return true;
    return false;
  }).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Get current portal title
  const getPortalTitle = () => {
    if (activeRole === 'admin') return 'Administrator Console';
    if (activeRole === 'instructor') return 'Instructor Overview';
    return 'Student Overview';
  };

  return (
    <>
      {currentUser?.role === 'admin' && activeRole !== null && activeRole !== 'admin' && (
        <div
          id="admin-role-preview-banner"
          className="sticky top-0 z-40 bg-amber-500 text-slate-950 px-4 py-1.5 flex items-center justify-between text-xs font-medium shadow-xs"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-slate-950 shrink-0" />
            <span>
              <strong>Admin Preview Mode:</strong> Viewing interface as{' '}
              <span className="capitalize font-bold">{activeRole}</span>. Your authenticated role remains Administrator.
            </span>
          </div>
          <button
            id="exit-admin-preview-btn"
            onClick={() => {
              switchRole('admin');
              navigate('/admin-dashboard');
            }}
            className="px-2.5 py-0.5 bg-slate-950 hover:bg-slate-800 text-white rounded font-bold text-[11px] transition-colors cursor-pointer shrink-0 ml-2"
          >
            Exit Preview
          </button>
        </div>
      )}
      <header
        id="main-navbar"
        className="sticky top-0 z-30 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between shrink-0 transition-colors"
      >
      {/* Left side: Hamburger, Back Button & Sleek Breadcrumbs */}
      <div className="flex items-center gap-2 sm:gap-3 text-slate-400">
        <button
          id="mobile-sidebar-toggle"
          onClick={onToggleSidebar}
          className="p-2 -ml-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden cursor-pointer"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          id="nav-back-button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/80 rounded-lg transition-colors cursor-pointer"
          title="Go to previous page"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden xs:inline sm:inline">Back</span>
        </button>

        <span className="text-slate-900 dark:text-white font-semibold text-sm sm:text-base">
          {getPortalTitle()}
        </span>
        <span className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
        <span className="text-sm text-slate-500 dark:text-slate-400 hidden sm:inline">
          Central University Campus
        </span>
      </div>

      {/* Right side: Search, Actions & User Profile */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Sleek Search Pill */}
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search records..."
            className="pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-full text-sm w-48 lg:w-64 focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-slate-100 placeholder:text-slate-400 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          {/* Dark Mode Toggle */}
          <button
            id="theme-toggle-btn"
            onClick={toggleTheme}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              id="notifications-bell-btn"
              onClick={() => setIsNotifOpen((prev) => !prev)}
              className="relative p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-blue-500 rounded-full ring-2 ring-white dark:ring-slate-900" />
              )}
            </button>

            {isNotifOpen && (
              <div
                id="notifications-dropdown"
                className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-3 z-50 overflow-hidden"
              >
                <div className="flex items-center justify-between px-4 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Notifications</h4>
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-full font-medium">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  <button
                    id="view-all-notifs-btn"
                    onClick={() => {
                      setIsNotifOpen(false);
                      const notifRoute =
                        activeRole === 'student'
                          ? '/student-notifications'
                          : activeRole === 'instructor'
                          ? '/calendar'
                          : '/admin-reports';
                      navigate(notifRoute);
                    }}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    View All
                  </button>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                  {notifications.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => markNotificationAsRead(item.id)}
                      className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer ${
                        !item.read ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h5 className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                          {item.title}
                        </h5>
                        {!item.read && <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1" />}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {item.message}
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 mt-2">
                        <span>{item.senderName}</span>
                        <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* User Profile Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            id="user-profile-menu-btn"
            onClick={() => setIsUserMenuOpen((prev) => !prev)}
            className="flex items-center gap-3 p-1 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer text-left"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                {currentUser?.name || 'Academic User'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentUser?.role === 'admin'
                  ? 'Super Administrator'
                  : currentUser?.role === 'instructor'
                  ? 'Faculty Professor'
                  : 'Enrolled Student'}
              </p>
            </div>
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-200 dark:bg-slate-700 border-2 border-white dark:border-slate-800 shadow-xs overflow-hidden shrink-0">
              <img
                src={
                  currentUser?.avatar && currentUser.avatar !== 'null' && currentUser.avatar !== 'undefined'
                    ? currentUser.avatar
                    : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={currentUser?.name || 'avatar'}
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
                }}
                className="w-full h-full object-cover"
              />
            </div>
          </button>

          {isUserMenuOpen && (
            <div
              id="user-dropdown-menu"
              className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50"
            >
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-medium text-slate-400">Signed in as</p>
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{currentUser?.email}</p>
              </div>

              <div className="py-1">
                <button
                  id="profile-dropdown-btn"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    if (activeRole === 'student') navigate('/student-profile');
                    else if (activeRole === 'instructor') navigate('/calendar');
                    else navigate('/admin-users');
                  }}
                  className="w-full px-4 py-2 text-left text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <UserIcon className="w-4 h-4 text-slate-500" /> My Profile
                </button>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-1">
                <button
                  id="logout-btn"
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2 font-medium cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
    </>
  );
};
