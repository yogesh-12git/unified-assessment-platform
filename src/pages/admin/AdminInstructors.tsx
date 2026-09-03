import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  GraduationCap,
  Briefcase,
  Award,
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  X,
  Mail,
  Phone,
  Calendar,
  Building,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { User } from '../../types';

const INSTRUCTOR_AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534751516642-a171fed2149b?w=150&auto=format&fit=crop&q=80',
];

const DEFAULT_INSTRUCTOR_AVATAR = INSTRUCTOR_AVATAR_PRESETS[0];

const getSafeAvatar = (avatar?: string | null) => {
  if (!avatar || avatar === 'null' || avatar === 'undefined' || avatar.trim() === '') {
    return DEFAULT_INSTRUCTOR_AVATAR;
  }
  return avatar;
};

export const AdminInstructors: React.FC = () => {
  const { users, departments, assignments, assessments, addUser, updateUser, deleteUser, addToast } =
    useData();
  const navigate = useNavigate();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');

  // Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<User | null>(null);
  const [detailsInstructor, setDetailsInstructor] = useState<User | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [designation, setDesignation] = useState('Associate Professor');
  const [specialization, setSpecialization] = useState('Algorithms & Machine Learning');
  const [avatar, setAvatar] = useState(DEFAULT_INSTRUCTOR_AVATAR);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  // Instructors list
  const allInstructors = users.filter((u) => u.role === 'instructor');

  const filteredInstructors = allInstructors.filter((inst) => {
    if (deptFilter !== 'all' && inst.department !== deptFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = inst.name.toLowerCase().includes(q);
      const matchEmail = inst.email.toLowerCase().includes(q);
      const matchDept = inst.department && inst.department.toLowerCase().includes(q);
      const matchDesig = inst.designation && inst.designation.toLowerCase().includes(q);
      const matchSpec = inst.specialization && inst.specialization.toLowerCase().includes(q);
      return matchName || matchEmail || matchDept || matchDesig || matchSpec;
    }
    return true;
  });

  const activeCount = allInstructors.filter((i) => i.status === 'active').length;
  const uniqueDepts = Array.from(new Set(allInstructors.map((i) => i.department).filter(Boolean)));

  // Open "Add Instructor" Modal
  const openAddModal = () => {
    setEditingInstructor(null);
    setName('');
    setEmail('');
    setPhone('+1 (555) 012-7890');
    setDepartment('Computer Science');
    setDesignation('Associate Professor');
    setSpecialization('Distributed Systems & Architecture');
    setAvatar(DEFAULT_INSTRUCTOR_AVATAR);
    setStatus('active');
    setModalOpen(true);
  };

  // Open "Edit Instructor" Modal
  const openEditModal = (inst: User) => {
    setEditingInstructor(inst);
    setName(inst.name);
    setEmail(inst.email);
    setPhone(inst.phone || '');
    setDepartment(inst.department || 'Computer Science');
    setDesignation(inst.designation || 'Associate Professor');
    setSpecialization(inst.specialization || 'Computer Science Research');
    setAvatar(getSafeAvatar(inst.avatar));
    setStatus(inst.status);
    setModalOpen(true);
  };

  // Save Instructor
  const handleSaveInstructor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      addToast('error', 'Validation Error', 'Full name and email are required.');
      return;
    }

    const cleanAvatar = getSafeAvatar(avatar);

    if (editingInstructor) {
      updateUser(editingInstructor.id, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        department,
        designation: designation.trim(),
        specialization: specialization.trim(),
        avatar: cleanAvatar,
        status,
      });

      if (detailsInstructor && detailsInstructor.id === editingInstructor.id) {
        setDetailsInstructor({
          ...detailsInstructor,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          department,
          designation: designation.trim(),
          specialization: specialization.trim(),
          avatar: cleanAvatar,
          status,
        });
      }

      addToast('success', 'Faculty Updated', `Updated faculty profile for ${name}`);
    } else {
      addUser({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role: 'instructor',
        department,
        designation: designation.trim(),
        specialization: specialization.trim(),
        avatar: cleanAvatar,
        status,
        instituteCode: 'UNIV-TECH-2025',
      });

      addToast('success', 'Faculty Appointed', `Registered new instructor: ${name}`);
    }

    setModalOpen(false);
  };

  // Permanent Delete
  const confirmDelete = () => {
    if (deletingId) {
      deleteUser(deletingId);
      addToast('success', 'Record Removed', 'Faculty profile removed from institutional registry.');
      if (detailsInstructor && detailsInstructor.id === deletingId) setDetailsInstructor(null);
      setDeletingId(null);
    }
  };

  // Helper to count teaching materials
  const getInstructorStats = (instId: string) => {
    const instAssignments = assignments.filter((a) => a.instructorId === instId);
    const instAssessments = assessments.filter((a) => a.instructorId === instId);
    return {
      assignmentCount: instAssignments.length,
      assessmentCount: instAssessments.length,
      assignments: instAssignments,
    };
  };

  return (
    <div className="space-y-6">
      {/* Top Admin Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Instructor Details & Faculty Directory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Access faculty credentials, departmental designations, research specializations, and teaching assignments
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2.5">
          <button
            id="admin-add-faculty-btn"
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs shadow-blue-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> + Add Instructor
          </button>
        </div>
      </div>

      {/* Navigation Tabs (Only Student Details, Instructor Details, Student Grades) */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 flex-wrap">
        <button
          id="tab-student-details"
          onClick={() => navigate('/admin-students')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 transition-all cursor-pointer"
        >
          <GraduationCap className="w-4 h-4 text-blue-500" />
          <span>Student Details</span>
        </button>

        <button
          id="tab-instructor-details"
          onClick={() => navigate('/admin-instructors')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-xs shadow-blue-600/20 cursor-pointer"
        >
          <Briefcase className="w-4 h-4" />
          <span>Instructor Details</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-white">
            {allInstructors.length}
          </span>
        </button>

        <button
          id="tab-student-grades"
          onClick={() => navigate('/admin-grades')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 transition-all cursor-pointer"
        >
          <Award className="w-4 h-4 text-amber-500" />
          <span>Student Grades</span>
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Faculty Members</span>
            <Briefcase className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {allInstructors.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Teaching & Research Faculty</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Departments Represented</span>
            <Building className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">
            {uniqueDepts.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Academic Divisions</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Status</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {activeCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">100% Active Appointments</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search faculty by name, department, designation, specialization, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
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

      {/* Faculty Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-4 w-16 text-center">Faculty</th>
                <th className="py-3.5 px-4">Instructor Name & Contact</th>
                <th className="py-3.5 px-4">Designation</th>
                <th className="py-3.5 px-4">Department & Specialization</th>
                <th className="py-3.5 px-4 text-center">Coursework Overseen</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredInstructors.length > 0 ? (
                filteredInstructors.map((inst) => {
                  const safeSrc = getSafeAvatar(inst.avatar);
                  const stats = getInstructorStats(inst.id);

                  return (
                    <tr
                      key={inst.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Avatar */}
                      <td className="py-3 px-4 text-center">
                        <img
                          src={safeSrc}
                          alt={inst.name}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = DEFAULT_INSTRUCTOR_AVATAR;
                          }}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-200 dark:ring-indigo-900/60 shadow-2xs group-hover:scale-105 transition-transform duration-200"
                        />
                      </td>

                      {/* Name & Contact */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                          {inst.name}
                        </div>
                        <div className="text-[11px] text-slate-400">{inst.email}</div>
                        {inst.phone && <div className="text-[10px] text-slate-400">{inst.phone}</div>}
                      </td>

                      {/* Designation */}
                      <td className="py-3 px-4 font-semibold text-slate-800 dark:text-slate-200">
                        {inst.designation || 'Faculty Instructor'}
                      </td>

                      {/* Department & Specialization */}
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {inst.department}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate max-w-xs">
                          {inst.specialization || 'Academic Instruction'}
                        </div>
                      </td>

                      {/* Assignments/Assessments */}
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/40">
                          <BookOpen className="w-3 h-3" /> {stats.assignmentCount} Assignments
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4 text-center">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Active
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Show Details */}
                          <button
                            onClick={() => setDetailsInstructor(inst)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                            title="Show Full Faculty Dossier"
                          >
                            <Eye className="w-3.5 h-3.5" /> Details
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => openEditModal(inst)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Edit Faculty Record"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => setDeletingId(inst.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Remove Faculty Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    No faculty instructors found matching current query.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. INSTRUCTOR DETAILS DOSSIER MODAL */}
      {/* ========================================================================= */}
      {detailsInstructor && (() => {
        const stats = getInstructorStats(detailsInstructor.id);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6 animate-in fade-in zoom-in-95 duration-150">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400">
                  Faculty Profile & Academic Record
                </span>
                <button
                  onClick={() => setDetailsInstructor(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Profile Card */}
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
                <img
                  src={getSafeAvatar(detailsInstructor.avatar)}
                  alt={detailsInstructor.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = DEFAULT_INSTRUCTOR_AVATAR;
                  }}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-indigo-500/20 shadow-md shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {detailsInstructor.name}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                      ACTIVE APPOINTMENT
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {detailsInstructor.designation || 'Faculty Instructor'}
                  </p>

                  <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400 flex-wrap">
                    <span className="font-mono bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                      ID: {detailsInstructor.id}
                    </span>
                    <span>Department of {detailsInstructor.department}</span>
                  </div>
                </div>
              </div>

              {/* Academic Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Specialization & Domain
                  </span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 block">
                    {detailsInstructor.specialization || 'Computer Science & Software Systems'}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Active Coursework Managed
                  </span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 block">
                    {stats.assignmentCount} Assignments Published
                  </span>
                </div>
              </div>

              {/* Contact Information */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                <h4 className="font-bold text-slate-900 dark:text-white text-xs mb-2">
                  Institutional Contact Parameters
                </h4>
                <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> University Email
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {detailsInstructor.email}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/80">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> Department Extension
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {detailsInstructor.phone || '+1 (555) 019-4400'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Faculty Appointment Date
                  </span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {detailsInstructor.joinedDate
                      ? new Date(detailsInstructor.joinedDate).toLocaleDateString()
                      : 'Active Tenure'}
                  </span>
                </div>
              </div>

              {/* Assignments Published */}
              {stats.assignments.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    Assignments Overseen by this Instructor ({stats.assignments.length})
                  </h4>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {stats.assignments.map((asg) => (
                      <div
                        key={asg.id}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {asg.title}
                          </div>
                          <div className="text-[10px] text-slate-400">{asg.subject}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                          {asg.totalMarks} Marks
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="pt-2 flex items-center justify-between">
                <button
                  onClick={() => {
                    const inst = detailsInstructor;
                    setDetailsInstructor(null);
                    openEditModal(inst);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit Faculty Record
                </button>
                <button
                  onClick={() => setDetailsInstructor(null)}
                  className="px-5 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs cursor-pointer hover:bg-slate-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* 2. ADD / EDIT INSTRUCTOR MODAL */}
      {/* ========================================================================= */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-600" />
                {editingInstructor ? 'Edit Faculty Record' : 'Appoint New Instructor'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveInstructor} className="mt-4 space-y-4 text-xs">
              {/* Avatar Preset */}
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Faculty Photo
                </label>
                <div className="flex items-center gap-4">
                  <img
                    src={getSafeAvatar(avatar)}
                    alt="Preview"
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500 shadow-sm shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Choose preset or supply custom image URL:
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {INSTRUCTOR_AVATAR_PRESETS.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setAvatar(p)}
                          className={`w-8 h-8 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                            avatar === p
                              ? 'border-indigo-600 scale-110 shadow-xs'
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
                  placeholder="Or paste custom photo URL..."
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="mt-2.5 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Full Name & Title
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dr. Arthur Bell"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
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
                    placeholder="a.bell@unified.edu"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Designation & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Academic Designation
                  </label>
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
                  >
                    <option value="Professor">Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Assistant Professor">Assistant Professor</option>
                    <option value="Senior Lecturer">Senior Lecturer</option>
                    <option value="Department Chair">Department Chair</option>
                    <option value="Adjunct Faculty">Adjunct Faculty</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Phone / Extension
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 012-3456"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Department & Specialization */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Specialization
                  </label>
                  <input
                    type="text"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="e.g. Distributed Computing"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer"
                >
                  {editingInstructor ? 'Save Changes' : 'Appoint Faculty'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. PERMANENT DELETE MODAL */}
      {/* ========================================================================= */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 text-rose-600">
              <AlertTriangle className="w-5 h-5" /> Remove Faculty Record
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Are you sure you want to remove this faculty instructor? Any coursework associated will remain in the institutional archive.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
