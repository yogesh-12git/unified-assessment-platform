import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  BarChart3,
  Bell,
  User,
  Sparkles,
  Database,
  Calendar,
  TrendingUp,
  Users,
  Award,
  PieChart,
  Send,
  ShieldCheck,
  Settings,
  GraduationCap,
  ChevronRight,
  LogOut,
  X,
  Megaphone,
  Briefcase,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { activeRole, currentUser, logout, switchRole } = useAuth();
  const navigate = useNavigate();

  const handleRoleSwitch = (role: 'student' | 'instructor' | 'admin') => {
    switchRole(role);
    if (role === 'student') navigate('/student-dashboard');
    else if (role === 'instructor') navigate('/instructor-assignments');
    else if (role === 'admin') navigate('/admin-students');
  };

  const studentLinks = [
    { name: 'Dashboard', path: '/student-dashboard', icon: LayoutDashboard },
    { name: 'Assignments', path: '/student-assignments', icon: FileText },
    { name: 'Online Assessments', path: '/student-assessments', icon: CheckSquare },
    { name: 'Results & Transcript', path: '/student-results', icon: BarChart3 },
    { name: 'Academic Calendar', path: '/calendar', icon: Calendar },
    { name: 'Notifications', path: '/student-notifications', icon: Bell },
    { name: 'Student Profile', path: '/student-profile', icon: User },
  ];

  const instructorLinks = [
    { name: 'Give Assignments', path: '/instructor-assignments', icon: FileText },
    { name: 'Important Messages', path: '/instructor-messages', icon: Megaphone },
  ];

  const adminLinks = [
    { name: 'Student Details', path: '/admin-students', icon: GraduationCap },
    { name: 'Instructor Details', path: '/admin-instructors', icon: Briefcase },
    { name: 'Student Grades', path: '/admin-grades', icon: Award },
  ];

  const currentLinks =
    activeRole === 'student'
      ? studentLinks
      : activeRole === 'instructor'
      ? instructorLinks
      : adminLinks;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        id="app-sidebar"
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 flex flex-col bg-[#0F172A] text-slate-200 transition-transform duration-200 ease-in-out shrink-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-800/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shadow-sm shadow-blue-500/20 shrink-0">
              <div className="w-4 h-4 border-2 border-white rounded-xs" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">Unified</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg lg:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {currentLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => onClose()}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-sm transition-all group ${
                    isActive
                      ? 'bg-blue-600/10 text-blue-400 font-medium border border-blue-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5 font-normal'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 transition-transform group-hover:scale-105" />
                  <span>{item.name}</span>
                </div>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Role View & User Info */}
        <div className="p-4 border-t border-slate-800 shrink-0 space-y-3">
          <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-800/60">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mb-2">Role View</p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => handleRoleSwitch('admin')}
                className={`flex-1 py-1 text-[10px] font-medium rounded transition-colors cursor-pointer ${
                  activeRole === 'admin'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700/80 hover:bg-slate-700 text-slate-300'
                }`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('instructor')}
                className={`flex-1 py-1 text-[10px] font-medium rounded transition-colors cursor-pointer ${
                  activeRole === 'instructor'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700/80 hover:bg-slate-700 text-slate-300'
                }`}
              >
                Inst.
              </button>
              <button
                type="button"
                onClick={() => handleRoleSwitch('student')}
                className={`flex-1 py-1 text-[10px] font-medium rounded transition-colors cursor-pointer ${
                  activeRole === 'student'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700/80 hover:bg-slate-700 text-slate-300'
                }`}
              >
                Stud.
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={
                  currentUser?.avatar && currentUser.avatar !== 'null' && currentUser.avatar !== 'undefined'
                    ? currentUser.avatar
                    : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                }
                alt={currentUser?.name}
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
                }}
                className="w-7 h-7 rounded-full object-cover ring-1 ring-slate-700 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-200 truncate">{currentUser?.name}</p>
                <p className="text-[10px] text-slate-400 capitalize">{currentUser?.role}</p>
              </div>
            </div>
            <button
              id="sidebar-signout-btn"
              onClick={() => {
                logout();
                navigate('/login');
              }}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
