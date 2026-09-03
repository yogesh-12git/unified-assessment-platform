import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  Users,
  UserPlus,
  Edit2,
  Trash2,
  Search,
  Filter,
  Shield,
  Briefcase,
  GraduationCap,
  X,
  CheckCircle2,
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  UserX,
  Eye,
  AlertTriangle,
  RotateCcw,
  BookOpen,
  Award,
  Phone,
  Mail,
  Building2,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { User, Role } from '../../types';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
];

const DEFAULT_AVATAR = AVATAR_PRESETS[0];

export const getSafeAvatar = (avatar?: string | null) => {
  if (!avatar || avatar === 'null' || avatar === 'undefined' || avatar.trim() === '') {
    return DEFAULT_AVATAR;
  }
  return avatar;
};

export const AdminUsers: React.FC = () => {
  const { currentUser } = useAuth();
  const { users, departments, assignments, submissions, addUser, updateUser, deleteUser, addToast } = useData();
  const navigate = useNavigate();

  // Active Directory Tab: 'students' | 'instructors' | 'all'
  const [activeTab, setActiveTab] = useState<'students' | 'instructors' | 'all'>('students');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');

  // Modals
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [detailsUser, setDetailsUser] = useState<User | null>(null);
  const [terminatingUser, setTerminatingUser] = useState<User | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form State
  const [formRole, setFormRole] = useState<Role>('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [studentId, setStudentId] = useState('');
  const [semester, setSemester] = useState('Semester 1');
  const [cgpa, setCgpa] = useState('3.80');
  const [designation, setDesignation] = useState('Associate Professor');
  const [specialization, setSpecialization] = useState('Artificial Intelligence');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR);

  // Filtered dataset according to active tab and filters
  const studentsList = users.filter((u) => u.role === 'student');
  const instructorsList = users.filter((u) => u.role === 'instructor');

  const displayedUsers = users.filter((u) => {
    // Tab Filter
    if (activeTab === 'students' && u.role !== 'student') return false;
    if (activeTab === 'instructors' && u.role !== 'instructor') return false;

    // Status Filter
    if (statusFilter !== 'all' && u.status !== statusFilter) return false;

    // Department Filter
    if (deptFilter !== 'all' && u.department !== deptFilter) return false;

    // Search Query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = u.name.toLowerCase().includes(q);
      const matchEmail = u.email.toLowerCase().includes(q);
      const matchId = u.studentId && u.studentId.toLowerCase().includes(q);
      const matchDept = u.department && u.department.toLowerCase().includes(q);
      const matchDesignation = u.designation && u.designation.toLowerCase().includes(q);
      return matchName || matchEmail || matchId || matchDept || matchDesignation;
    }

    return true;
  });

  // Open "Add Student" Modal
  const openAddStudentModal = () => {
    setEditingUser(null);
    setFormRole('student');
    setName('');
    setEmail('');
    setPhone('+1 (555) 234-8901');
    setDepartment('Computer Science');
    setStudentId(`STU-2025-${Math.floor(100 + Math.random() * 900)}`);
    setSemester('Semester 1');
    setCgpa('3.85');
    setStatus('active');
    setAvatar(DEFAULT_AVATAR);
    setEnrollModalOpen(true);
  };

  // Open "Add Instructor" Modal
  const openAddInstructorModal = () => {
    setEditingUser(null);
    setFormRole('instructor');
    setName('');
    setEmail('');
    setPhone('+1 (555) 456-7890');
    setDepartment('Computer Science');
    setDesignation('Assistant Professor');
    setSpecialization('Distributed Systems & Cloud Computing');
    setStatus('active');
    setAvatar(DEFAULT_AVATAR);
    setEnrollModalOpen(true);
  };

  // Open "Edit" Modal
  const openEditModal = (u: User) => {
    setEditingUser(u);
    setFormRole(u.role);
    setName(u.name);
    setEmail(u.email);
    setPhone(u.phone || '');
    setDepartment(u.department || 'Computer Science');
    setStudentId(u.studentId || `STU-2025-${Math.floor(100 + Math.random() * 900)}`);
    setSemester(u.semester || 'Semester 1');
    setCgpa(u.cgpa ? String(u.cgpa) : '3.80');
    setDesignation(u.designation || 'Lecturer');
    setSpecialization(u.specialization || 'General Studies');
    setStatus(u.status);
    setAvatar(getSafeAvatar(u.avatar));
    setEnrollModalOpen(true);
  };

  // Save User (Create or Edit)
  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      addToast('error', 'Validation Error', 'Full name and email are mandatory.');
      return;
    }

    const cleanAvatar = getSafeAvatar(avatar);

    if (editingUser) {
      updateUser(editingUser.id, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        department,
        role: formRole,
        status,
        avatar: cleanAvatar,
        studentId: formRole === 'student' ? studentId.trim() : undefined,
        semester: formRole === 'student' ? semester : undefined,
        cgpa: formRole === 'student' ? Number(cgpa) || 3.5 : undefined,
        designation: formRole === 'instructor' ? designation : undefined,
        specialization: formRole === 'instructor' ? specialization : undefined,
      });

      // Also refresh details modal if open
      if (detailsUser && detailsUser.id === editingUser.id) {
        setDetailsUser({
          ...detailsUser,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          department,
          status,
          avatar: cleanAvatar,
          studentId: formRole === 'student' ? studentId.trim() : undefined,
          semester: formRole === 'student' ? semester : undefined,
          cgpa: formRole === 'student' ? Number(cgpa) || 3.5 : undefined,
          designation: formRole === 'instructor' ? designation : undefined,
          specialization: formRole === 'instructor' ? specialization : undefined,
        });
      }

      addToast('success', 'Profile Updated', `Updated details for ${name}`);
    } else {
      addUser({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role: formRole,
        department,
        avatar: cleanAvatar,
        status,
        instituteCode: 'UNIV-TECH-2025',
        studentId: formRole === 'student' ? studentId.trim() : undefined,
        semester: formRole === 'student' ? semester : undefined,
        cgpa: formRole === 'student' ? Number(cgpa) || 3.5 : undefined,
        designation: formRole === 'instructor' ? designation : undefined,
        specialization: formRole === 'instructor' ? specialization : undefined,
      });

      addToast('success', 'Member Enrolled', `Enrolled new ${formRole}: ${name}`);
    }

    setEnrollModalOpen(false);
  };

  // Terminate Student Action (marks status as inactive)
  const confirmTerminateStudent = () => {
    if (terminatingUser) {
      updateUser(terminatingUser.id, { status: 'inactive' });
      addToast('info', 'Student Terminated', `${terminatingUser.name} enrollment terminated and account deactivated.`);
      if (detailsUser && detailsUser.id === terminatingUser.id) {
        setDetailsUser({ ...detailsUser, status: 'inactive' });
      }
      setTerminatingUser(null);
    }
  };

  // Reinstate Student Action (marks status as active)
  const handleReinstateStudent = (u: User) => {
    updateUser(u.id, { status: 'active' });
    addToast('success', 'Student Reinstated', `${u.name} active standing restored.`);
    if (detailsUser && detailsUser.id === u.id) {
      setDetailsUser({ ...detailsUser, status: 'active' });
    }
  };

  // Permanent Delete Action
  const confirmPermanentDelete = () => {
    if (deletingId) {
      if (deletingId === currentUser?.id) {
        addToast('error', 'Action Prohibited', 'You cannot delete your own active admin account.');
        setDeletingId(null);
        return;
      }
      deleteUser(deletingId);
      addToast('success', 'Account Removed', 'Record has been permanently deleted.');
      if (detailsUser && detailsUser.id === deletingId) {
        setDetailsUser(null);
      }
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            id="admin-users-back-btn"
            onClick={() => navigate(-1)}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 shadow-2xs"
            title="Go Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Institutional User Directory
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Manage student enrollment, terminate standing, review dossiers, and inspect instructor faculty
            </p>
          </div>
        </div>

        {/* Action Buttons: Add Student & Add Instructor */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            id="admin-add-student-btn"
            onClick={openAddStudentModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs shadow-blue-600/20 transition-all cursor-pointer"
          >
            <GraduationCap className="w-4 h-4" /> + Add Student
          </button>

          <button
            id="admin-add-instructor-btn"
            onClick={openAddInstructorModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
          >
            <Briefcase className="w-4 h-4 text-indigo-500" /> + Add Instructor
          </button>
        </div>
      </div>

      {/* Directory Section Navigation Tabs (Students vs Instructors vs All) */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 flex-wrap gap-3">
        <div className="flex gap-2">
          {/* Students Tab */}
          <button
            id="tab-students"
            onClick={() => setActiveTab('students')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'students'
                ? 'bg-blue-600 text-white shadow-xs shadow-blue-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Students</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeTab === 'students'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {studentsList.length}
            </span>
          </button>

          {/* Instructors Tab */}
          <button
            id="tab-instructors"
            onClick={() => setActiveTab('instructors')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'instructors'
                ? 'bg-indigo-600 text-white shadow-xs shadow-indigo-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Instructors</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeTab === 'instructors'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {instructorsList.length}
            </span>
          </button>

          {/* All Users Tab */}
          <button
            id="tab-all-users"
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>All Members</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeTab === 'all'
                  ? 'bg-white/20 text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {users.length}
            </span>
          </button>
        </div>

        {/* Quick count summary */}
        <div className="text-xs text-slate-400 font-medium">
          Showing {displayedUsers.length} {activeTab === 'students' ? 'students' : activeTab === 'instructors' ? 'instructors' : 'members'}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder={
              activeTab === 'students'
                ? 'Search students by name, email, Student ID, or department...'
                : activeTab === 'instructors'
                ? 'Search instructors by name, designation, specialization...'
                : 'Search any user...'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Standing</option>
            <option value="inactive">Terminated / Inactive</option>
          </select>

          {/* Department Filter */}
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-4 w-20 text-center">Profile</th>
                <th className="py-3.5 px-4">Name & Contact</th>
                {activeTab === 'students' ? (
                  <>
                    <th className="py-3.5 px-4">Student ID</th>
                    <th className="py-3.5 px-4">Department & Term</th>
                    <th className="py-3.5 px-4 text-center">CGPA</th>
                  </>
                ) : activeTab === 'instructors' ? (
                  <>
                    <th className="py-3.5 px-4">Designation</th>
                    <th className="py-3.5 px-4">Department</th>
                    <th className="py-3.5 px-4">Specialization</th>
                  </>
                ) : (
                  <>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Department</th>
                    <th className="py-3.5 px-4">ID</th>
                  </>
                )}
                <th className="py-3.5 px-4 text-center">Enrollment Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {displayedUsers.length > 0 ? (
                displayedUsers.map((u) => {
                  const safeSrc = getSafeAvatar(u.avatar);
                  const isStudent = u.role === 'student';
                  const isTerminated = u.status === 'inactive';

                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Profile Image with Status Ring */}
                      <td className="py-3 px-4 text-center">
                        <div className="relative inline-flex items-center justify-center">
                          <img
                            src={safeSrc}
                            alt={u.name}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = DEFAULT_AVATAR;
                            }}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700 shadow-2xs group-hover:scale-105 transition-transform duration-200"
                          />
                          <span
                            className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                              !isTerminated ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                            title={!isTerminated ? 'Active' : 'Terminated / Inactive'}
                          />
                        </div>
                      </td>

                      {/* Name & Contact */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {isTerminated && (
                            <span className="px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400">
                              TERMINATED
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">{u.email}</div>
                        {u.phone && <div className="text-[10px] text-slate-400">{u.phone}</div>}
                      </td>

                      {/* Tab Specific Columns */}
                      {activeTab === 'students' ? (
                        <>
                          <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300 font-semibold">
                            {u.studentId || u.id.slice(0, 8)}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            <div>{u.department}</div>
                            <div className="text-[10px] text-slate-400">{u.semester || 'Semester 1'}</div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/40">
                              {u.cgpa ? Number(u.cgpa).toFixed(2) : '3.80'}
                            </span>
                          </td>
                        </>
                      ) : activeTab === 'instructors' ? (
                        <>
                          <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                            {u.designation || 'Faculty Member'}
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            {u.department}
                          </td>
                          <td className="py-3 px-4 text-slate-500 text-[11px]">
                            {u.specialization || 'Academic Research'}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                u.role === 'admin'
                                  ? 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400'
                                  : u.role === 'instructor'
                                  ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400'
                                  : 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            {u.department}
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                            {u.studentId || u.id.slice(0, 8)}
                          </td>
                        </>
                      )}

                      {/* Status Column */}
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            !isTerminated
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40'
                              : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              !isTerminated ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          {!isTerminated ? 'Active' : 'Terminated'}
                        </span>
                      </td>

                      {/* Action Buttons: Show Details, Edit, Terminate, Delete */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Show Details Action */}
                          <button
                            onClick={() => setDetailsUser(u)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Show Student / User Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Edit Action */}
                          <button
                            onClick={() => openEditModal(u)}
                            className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Edit Record"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {/* Terminate or Reinstate Student */}
                          {isStudent && (
                            <>
                              {!isTerminated ? (
                                <button
                                  onClick={() => setTerminatingUser(u)}
                                  className="p-1.5 text-slate-500 hover:text-amber-600 rounded-lg hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
                                  title="Terminate Student Enrollment"
                                >
                                  <UserX className="w-4 h-4 text-amber-500" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleReinstateStudent(u)}
                                  className="p-1.5 text-slate-500 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                                  title="Reinstate Terminated Student"
                                >
                                  <RotateCcw className="w-4 h-4 text-emerald-500" />
                                </button>
                              )}
                            </>
                          )}

                          {/* Permanent Delete Action */}
                          <button
                            onClick={() => setDeletingId(u.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Delete Permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    No matching records found in {activeTab}. Try clearing filters or add a new record.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. STUDENT / USER DETAILS DOSSIER MODAL ("Show Their Details") */}
      {/* ========================================================================= */}
      {detailsUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400">
                  {detailsUser.role === 'student' ? 'Student Academic Dossier' : 'Faculty Profile Record'}
                </span>
              </div>
              <button
                onClick={() => setDetailsUser(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Overview Card */}
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
              <div className="relative">
                <img
                  src={getSafeAvatar(detailsUser.avatar)}
                  alt={detailsUser.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = DEFAULT_AVATAR;
                  }}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-500/20 shadow-md"
                />
                <span
                  className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                    detailsUser.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  title={detailsUser.status === 'active' ? 'Active' : 'Terminated'}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {detailsUser.name}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      detailsUser.status === 'active'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                        : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {detailsUser.status === 'active' ? 'ACTIVE ENROLLMENT' : 'TERMINATED ENROLLMENT'}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {detailsUser.email}
                </p>

                <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400 flex-wrap">
                  <span className="font-mono bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                    ID: {detailsUser.studentId || detailsUser.id.slice(0, 10)}
                  </span>
                  <span>Institute: {detailsUser.instituteCode || 'UNIV-TECH-2025'}</span>
                </div>
              </div>
            </div>

            {/* Academic & Departmental Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Department
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">
                  {detailsUser.department}
                </span>
              </div>

              {detailsUser.role === 'student' ? (
                <>
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Academic Term
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block">
                      {detailsUser.semester || 'Semester 1'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Cumulative CGPA
                    </span>
                    <span className="font-extrabold text-blue-600 dark:text-blue-400 text-sm block">
                      {detailsUser.cgpa ? Number(detailsUser.cgpa).toFixed(2) : '3.80'} / 4.00
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Designation
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">
                      {detailsUser.designation || 'Faculty Member'}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                      Specialization
                    </span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400 text-xs block truncate">
                      {detailsUser.specialization || 'Academic Research'}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Contact & Registration Information */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs mb-2">
                Registration & Contact Parameters
              </h4>
              <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> Email
                </span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{detailsUser.email}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> Phone
                </span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{detailsUser.phone || 'Not recorded'}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Enrolled Since
                </span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {detailsUser.joinedDate ? new Date(detailsUser.joinedDate).toLocaleDateString() : 'Active Term'}
                </span>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="pt-2 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                {/* Edit Button */}
                <button
                  onClick={() => {
                    const u = detailsUser;
                    setDetailsUser(null);
                    openEditModal(u);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                </button>

                {/* Terminate or Reinstate Button */}
                {detailsUser.role === 'student' && (
                  <>
                    {detailsUser.status === 'active' ? (
                      <button
                        onClick={() => {
                          const u = detailsUser;
                          setDetailsUser(null);
                          setTerminatingUser(u);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        <UserX className="w-3.5 h-3.5" /> Terminate Student
                      </button>
                    ) : (
                      <button
                        onClick={() => handleReinstateStudent(detailsUser)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Reinstate Student
                      </button>
                    )}
                  </>
                )}
              </div>

              <button
                onClick={() => setDetailsUser(null)}
                className="px-5 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. TERMINATE STUDENT ENROLLMENT CONFIRMATION MODAL ("Also Terminate") */}
      {/* ========================================================================= */}
      {terminatingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
              <div className="p-2.5 rounded-2xl bg-rose-100 dark:bg-rose-950/60">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Terminate Student Enrollment
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Revoke active standing and suspend portal access
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs space-y-2">
              <p className="text-slate-800 dark:text-slate-200">
                Are you sure you want to terminate enrollment for:
              </p>
              <div className="font-bold text-slate-900 dark:text-white text-sm">
                {terminatingUser.name}
              </div>
              <div className="text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                Student ID: {terminatingUser.studentId || terminatingUser.id} • {terminatingUser.department}
              </div>
              <p className="text-[11px] text-rose-700 dark:text-rose-400 pt-1">
                Terminating will set this student’s account status to <strong>INACTIVE</strong>. The student will be marked as Terminated across the institution and barred from exams and assignment submissions.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setTerminatingUser(null)}
                className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmTerminateStudent}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer"
              >
                Confirm Termination
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. ADD / EDIT USER MODAL ("Add Student", "Edit") */}
      {/* ========================================================================= */}
      {enrollModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {formRole === 'student' ? (
                  <>
                    <GraduationCap className="w-5 h-5 text-blue-600" />
                    {editingUser ? 'Edit Student Profile' : 'Enroll New Student'}
                  </>
                ) : (
                  <>
                    <Briefcase className="w-5 h-5 text-indigo-600" />
                    {editingUser ? 'Edit Instructor Profile' : 'Enroll Faculty Instructor'}
                  </>
                )}
              </h3>
              <button
                onClick={() => setEnrollModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="mt-4 space-y-4 text-xs">
              {/* Profile Image Picker with Live Preview */}
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Profile Photo
                </label>
                <div className="flex items-center gap-4">
                  <img
                    src={getSafeAvatar(avatar)}
                    alt="Preview"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = DEFAULT_AVATAR;
                    }}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-blue-500 shadow-sm shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Choose preset or supply custom image URL:
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {AVATAR_PRESETS.slice(0, 5).map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setAvatar(p)}
                          className={`w-8 h-8 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                            avatar === p
                              ? 'border-blue-600 scale-110 shadow-xs'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={p} alt={`preset-${idx}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <input
                  type="url"
                  placeholder="Or paste custom image URL..."
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="mt-2.5 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Full Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya Chen"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Academic Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="m.chen@univ.edu"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Role & Department */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Role
                  </label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as Role)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Student Specific Fields (Student ID, Semester, CGPA) */}
              {formRole === 'student' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
                  <div>
                    <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Student ID
                    </label>
                    <input
                      type="text"
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="STU-2025-001"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Semester
                    </label>
                    <select
                      value={semester}
                      onChange={(e) => setSemester(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                    >
                      <option value="Semester 1">Semester 1</option>
                      <option value="Semester 2">Semester 2</option>
                      <option value="Semester 3">Semester 3</option>
                      <option value="Semester 4">Semester 4</option>
                      <option value="Semester 5">Semester 5</option>
                      <option value="Semester 6">Semester 6</option>
                      <option value="Semester 7">Semester 7</option>
                      <option value="Semester 8">Semester 8</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Current CGPA
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="4.00"
                      value={cgpa}
                      onChange={(e) => setCgpa(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
                    />
                  </div>
                </div>
              )}

              {/* Instructor Specific Fields */}
              {formRole === 'instructor' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40">
                  <div>
                    <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      placeholder="e.g. Associate Professor"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Specialization
                    </label>
                    <input
                      type="text"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      placeholder="e.g. Distributed Computing"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              )}

              {/* Phone and Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 012-3456"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Account Standing
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'active' | 'inactive')}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-bold"
                  >
                    <option value="active">Active Standing</option>
                    <option value="inactive">Terminated / Inactive</option>
                  </select>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEnrollModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer"
                >
                  {editingUser ? 'Save Updates' : formRole === 'student' ? 'Enroll Student' : 'Save Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. PERMANENT DELETE CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Permanently Delete Record?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This action cannot be undone. All associated records, grades, and assignments for this member will be permanently expunged.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmPermanentDelete}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
