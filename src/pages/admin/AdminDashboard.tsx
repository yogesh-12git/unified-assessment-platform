import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  Users,
  GraduationCap,
  Briefcase,
  FileText,
  CheckSquare,
  Building,
  Shield,
  ArrowUpRight,
  TrendingUp,
  Activity,
  Plus,
  Layers,
  ChevronRight,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { currentUser, switchRole } = useAuth();
  const { users, assignments, assessments, departments, logs, addToast } = useData();
  const navigate = useNavigate();

  const studentsCount = users.filter((u) => u.role === 'student').length;
  const instructorsCount = users.filter((u) => u.role === 'instructor').length;

  return (
    <div className="space-y-6">
      {/* Admin Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-950 to-blue-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold mb-3 border border-blue-500/30">
            <Shield className="w-3.5 h-3.5" />
            <span>Institution Administration</span>
            <span>•</span>
            <span>All Privileges Granted</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Campus Administrator Console
          </h1>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Oversee <strong className="text-white">{users.length} campus users</strong> across{' '}
            <strong className="text-white">{departments.length} academic departments</strong>. Manage faculty appointments, online proctored exams, and security policies.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              id="admin-manage-users-btn"
              onClick={() => navigate('/admin-users')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>User Directory</span>
            </button>
            <button
              id="admin-departments-btn"
              onClick={() => navigate('/admin-departments')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl backdrop-blur-xs transition-colors cursor-pointer"
            >
              Departments & Courses
            </button>
          </div>
        </div>
      </div>

      {/* Quick Navigation to Admin Sections & Role Preview */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-900/50 rounded-2xl p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
            <Layers className="w-4 h-4" /> Administrative Portals & Role Preview
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Access authorized institutional oversight portals or preview permitted student & faculty interfaces:
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => navigate('/admin-students')}
            className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
          >
            Student Directory
          </button>
          <button
            onClick={() => navigate('/admin-instructors')}
            className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
          >
            Instructor Directory
          </button>
          <button
            onClick={() => navigate('/admin-grades')}
            className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
          >
            Student Grades
          </button>
          <button
            id="admin-preview-student-btn"
            onClick={() => {
              switchRole('student');
              addToast('info', 'Admin Preview Mode', 'Viewing platform as Student. Administrator permissions retained.');
              navigate('/student-dashboard');
            }}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors shadow-xs cursor-pointer flex items-center gap-1"
          >
            <GraduationCap className="w-3.5 h-3.5" /> Preview Student
          </button>
          <button
            id="admin-preview-instructor-btn"
            onClick={() => {
              switchRole('instructor');
              addToast('info', 'Admin Preview Mode', 'Viewing platform as Faculty. Administrator permissions retained.');
              navigate('/instructor-dashboard');
            }}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors shadow-xs cursor-pointer flex items-center gap-1"
          >
            <Briefcase className="w-3.5 h-3.5" /> Preview Faculty
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 shrink-0">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-lg">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/60 px-2 py-0.5 rounded">
              +12%
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Total Students</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{studentsCount}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <Building className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded">
              Static
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Departments</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{departments.length}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-lg">
              <CheckSquare className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-red-500 bg-red-50 dark:bg-red-950/60 px-2 py-0.5 rounded">
              Active
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Active Tests</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{assessments.length}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 rounded-lg">
              <Briefcase className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/60 px-2 py-0.5 rounded">
              +0.8
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Total Faculty</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{instructorsCount}</p>
        </div>
      </div>

      {/* Main Grid: Recent Assessments & Submission Velocity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Assessments Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Recent Assessment Activity</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Real-time status across academic courses</p>
            </div>
            <button
              onClick={() => navigate('/calendar')}
              className="text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
            >
              View Calendar
            </button>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/60 dark:bg-slate-800/40 text-[11px] uppercase tracking-wider text-slate-400 font-bold border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Instructor</th>
                  <th className="px-6 py-4">Questions</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {assessments.slice(0, 5).map((asm) => (
                  <tr key={asm.id} className="text-sm hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                      <div>{asm.title}</div>
                      <div className="text-[11px] text-slate-400 font-normal">{asm.subject}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300 text-xs">
                      {asm.instructorName}
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400 text-xs">
                      {asm.questions.length} items ({asm.durationMinutes}m)
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-full ${
                          asm.isPublished
                            ? 'bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-400'
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400'
                        }`}
                      >
                        {asm.isPublished ? 'ACTIVE' : 'DRAFT'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Submission Velocity Chart & Analytics */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col p-6">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
            <h3 className="font-bold text-slate-900 dark:text-white">Submission Velocity</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Weekly student exam completions</p>
          </div>

          <div className="flex-1 flex flex-col justify-between">
            <div className="h-40 flex items-end justify-between gap-3 px-2 pt-6">
              <div className="w-full bg-blue-500/80 dark:bg-blue-600/70 rounded-t-lg relative" style={{ height: '40%' }}>
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-500">Mon</span>
              </div>
              <div className="w-full bg-blue-500/80 dark:bg-blue-600/70 rounded-t-lg relative" style={{ height: '70%' }}>
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-500">Tue</span>
              </div>
              <div className="w-full bg-blue-500/80 dark:bg-blue-600/70 rounded-t-lg relative" style={{ height: '90%' }}>
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-500">Wed</span>
              </div>
              <div className="w-full bg-blue-600 rounded-t-lg relative shadow-[0_0_15px_rgba(37,99,235,0.3)]" style={{ height: '100%' }}>
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-blue-600 dark:text-blue-400">Today</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-t-lg relative" style={{ height: '55%' }}>
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-400">Fri</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-t-lg relative" style={{ height: '30%' }}>
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-400">Sat</span>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500 dark:text-slate-400">Avg. Completion Time</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">42 mins</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-[72%] rounded-full" />
              </div>
              <p className="text-[11px] text-slate-400 italic text-center">Data refreshed 2 minutes ago</p>
            </div>
          </div>
        </div>
      </div>

      {/* Lower Grids: Recent System Activity Logs & Registered Users */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Activity Audit Trail */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                System Activity Audit Trail
              </h3>
              <p className="text-xs text-slate-500">Real-time institutional events & user actions</p>
            </div>
            <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
              <Activity className="w-4 h-4" />
            </div>
          </div>

          <div className="space-y-3">
            {logs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{log.action}</div>
                  <div className="text-slate-500 text-[11px] mt-0.5">{log.details}</div>
                  <div className="text-slate-400 text-[10px] mt-1">Initiator: {log.userName}</div>
                </div>

                <span className="text-[10px] text-slate-400 shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Registered Users */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Institutional User Directory
              </h3>
              <p className="text-xs text-slate-500">Recently active students and professors</p>
            </div>
            <button
              onClick={() => navigate('/admin-users')}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              Manage all <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {users.slice(0, 5).map((u) => (
              <div
                key={u.id}
                className="p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={
                      u.avatar && u.avatar !== 'null' && u.avatar !== 'undefined'
                        ? u.avatar
                        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
                    }
                    alt={u.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80';
                    }}
                    className="w-9 h-9 rounded-full object-cover"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {u.name}
                    </div>
                    <div className="text-[11px] text-slate-400">{u.email}</div>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    u.role === 'admin'
                      ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400'
                      : u.role === 'instructor'
                      ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400'
                      : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
                  }`}
                >
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
