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
  UserX,
  RotateCcw,
  Trash2,
  X,
  Mail,
  Phone,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  FileText,
  BarChart3,
  TrendingUp,
} from 'lucide-react';
import { User, Role } from '../../types';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
];

const DEFAULT_AVATAR = AVATAR_PRESETS[1];

export const getSafeAvatar = (avatar?: string | null) => {
  if (!avatar || avatar === 'null' || avatar === 'undefined' || avatar.trim() === '') {
    return DEFAULT_AVATAR;
  }
  return avatar;
};

export const AdminStudents: React.FC = () => {
  const { currentUser } = useAuth();
  const {
    users,
    departments,
    submissions,
    testSubmissions,
    assessments,
    assignments,
    addUser,
    updateUser,
    deleteUser,
    addToast,
  } = useData();
  const navigate = useNavigate();

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');

  // Modals State
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<User | null>(null);
  const [detailsStudent, setDetailsStudent] = useState<User | null>(null);
  const [gradeModalStudent, setGradeModalStudent] = useState<User | null>(null);
  const [terminatingStudent, setTerminatingStudent] = useState<User | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [studentId, setStudentId] = useState('');
  const [semester, setSemester] = useState('Semester 6');
  const [cgpa, setCgpa] = useState('3.85');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR);

  // Filter students
  const allStudents = users.filter((u) => u.role === 'student');

  const filteredStudents = allStudents.filter((s) => {
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    if (deptFilter !== 'all' && s.department !== deptFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = s.name.toLowerCase().includes(q);
      const matchEmail = s.email.toLowerCase().includes(q);
      const matchId = s.studentId && s.studentId.toLowerCase().includes(q);
      const matchDept = s.department && s.department.toLowerCase().includes(q);
      return matchName || matchEmail || matchId || matchDept;
    }
    return true;
  });

  const activeCount = allStudents.filter((s) => s.status === 'active').length;
  const terminatedCount = allStudents.filter((s) => s.status === 'inactive').length;
  const avgCgpa =
    allStudents.length > 0
      ? (
          allStudents.reduce((acc, curr) => acc + (Number(curr.cgpa) || 3.5), 0) /
          allStudents.length
        ).toFixed(2)
      : '3.75';

  // Open "Add Student" Modal
  const openAddStudentModal = () => {
    setEditingStudent(null);
    setName('');
    setEmail('');
    setPhone('+1 (555) 234-8901');
    setDepartment('Computer Science');
    setStudentId(`STU-2025-${Math.floor(100 + Math.random() * 900)}`);
    setSemester('Semester 6');
    setCgpa('3.85');
    setStatus('active');
    setAvatar(DEFAULT_AVATAR);
    setEnrollModalOpen(true);
  };

  // Open "Edit Student" Modal
  const openEditModal = (student: User) => {
    setEditingStudent(student);
    setName(student.name);
    setEmail(student.email);
    setPhone(student.phone || '');
    setDepartment(student.department || 'Computer Science');
    setStudentId(student.studentId || `STU-2025-${Math.floor(100 + Math.random() * 900)}`);
    setSemester(student.semester || 'Semester 6');
    setCgpa(student.cgpa ? String(student.cgpa) : '3.80');
    setStatus(student.status);
    setAvatar(getSafeAvatar(student.avatar));
    setEnrollModalOpen(true);
  };

  // Save Student
  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      addToast('error', 'Validation Error', 'Full name and email are mandatory.');
      return;
    }

    const cleanAvatar = getSafeAvatar(avatar);

    if (editingStudent) {
      updateUser(editingStudent.id, {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        department,
        status,
        avatar: cleanAvatar,
        studentId: studentId.trim(),
        semester,
        cgpa: Number(cgpa) || 3.5,
      });

      if (detailsStudent && detailsStudent.id === editingStudent.id) {
        setDetailsStudent({
          ...detailsStudent,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          department,
          status,
          avatar: cleanAvatar,
          studentId: studentId.trim(),
          semester,
          cgpa: Number(cgpa) || 3.5,
        });
      }

      addToast('success', 'Student Updated', `Updated credentials for ${name}`);
    } else {
      addUser({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role: 'student',
        department,
        avatar: cleanAvatar,
        status,
        instituteCode: 'UNIV-TECH-2025',
        studentId: studentId.trim(),
        semester,
        cgpa: Number(cgpa) || 3.5,
      });

      addToast('success', 'Student Enrolled', `Enrolled new student: ${name}`);
    }

    setEnrollModalOpen(false);
  };

  // Terminate Student
  const confirmTerminateStudent = () => {
    if (terminatingStudent) {
      updateUser(terminatingStudent.id, { status: 'inactive' });
      addToast('info', 'Student Terminated', `${terminatingStudent.name} enrollment terminated.`);
      if (detailsStudent && detailsStudent.id === terminatingStudent.id) {
        setDetailsStudent({ ...detailsStudent, status: 'inactive' });
      }
      setTerminatingStudent(null);
    }
  };

  // Reinstate Student
  const handleReinstateStudent = (student: User) => {
    updateUser(student.id, { status: 'active' });
    addToast('success', 'Student Reinstated', `${student.name} active standing restored.`);
    if (detailsStudent && detailsStudent.id === student.id) {
      setDetailsStudent({ ...detailsStudent, status: 'active' });
    }
  };

  // Permanent Delete
  const confirmDelete = () => {
    if (deletingId) {
      deleteUser(deletingId);
      addToast('success', 'Record Deleted', 'Student permanently removed from directory.');
      if (detailsStudent && detailsStudent.id === deletingId) setDetailsStudent(null);
      if (gradeModalStudent && gradeModalStudent.id === deletingId) setGradeModalStudent(null);
      setDeletingId(null);
    }
  };

  // Helper to fetch student grades for the modal
  const getStudentGradesData = (student: User) => {
    const studentTests = testSubmissions.filter((t) => t.studentId === student.id);
    const studentAssignments = submissions.filter((s) => s.studentId === student.id);

    return {
      tests: studentTests.map((t) => {
        const parent = assessments.find((a) => a.id === t.assessmentId);
        return {
          id: t.id,
          title: parent?.title || 'Academic Assessment',
          code: parent?.code || 'TEST',
          subject: parent?.subject || student.department,
          score: t.score,
          totalMarks: t.totalMarks,
          percentage: t.percentage,
          grade: t.grade,
          date: t.submittedAt,
        };
      }),
      assignments: studentAssignments.map((s) => {
        const parent = assignments.find((a) => a.id === s.assignmentId);
        return {
          id: s.id,
          title: parent?.title || 'Coursework Assignment',
          subject: parent?.subject || student.department,
          marksObtained: s.marksObtained,
          totalMarks: parent?.totalMarks || 100,
          grade: s.grade || 'A',
          feedback: s.instructorFeedback || s.comments || 'Completed satisfactorily.',
          submittedAt: s.submissionDate,
        };
      }),
    };
  };

  return (
    <div className="space-y-6">
      {/* Top Admin Section Header with 3 Core Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Student Details & Academic Dossiers
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Administer enrolled students, inspect individual academic dossiers, terminate standing, and review grades
          </p>
        </div>

        {/* Primary Action Button */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            id="admin-add-student-btn"
            onClick={openAddStudentModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs shadow-blue-600/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" /> + Add Student
          </button>
          <button
            id="admin-jump-grades-btn"
            onClick={() => navigate('/admin-grades')}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
          >
            <Award className="w-4 h-4 text-amber-500" /> See All Grades
          </button>
        </div>
      </div>

      {/* Navigation Tabs (Only Student Details, Instructor Details, Student Grades) */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 flex-wrap">
        <button
          id="tab-student-details"
          onClick={() => navigate('/admin-students')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white shadow-xs shadow-blue-600/20 cursor-pointer"
        >
          <GraduationCap className="w-4 h-4" />
          <span>Student Details</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-white">
            {allStudents.length}
          </span>
        </button>

        <button
          id="tab-instructor-details"
          onClick={() => navigate('/admin-instructors')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 transition-all cursor-pointer"
        >
          <Briefcase className="w-4 h-4 text-indigo-500" />
          <span>Instructor Details</span>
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Enrolled</span>
            <GraduationCap className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {allStudents.length}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Institutional Student Body</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Active Standing</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {activeCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Eligible for Courses & Exams</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Terminated / Inactive</span>
            <UserX className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400">
            {terminatedCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Enrollment Suspended</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Average CGPA</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">
            {avgCgpa} <span className="text-xs font-normal text-slate-400">/ 4.00</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Campus Grade Metric</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search students by name, email, Student ID, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Standing</option>
            <option value="inactive">Terminated / Inactive</option>
          </select>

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

      {/* Student Directory Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-4 w-16 text-center">Profile</th>
                <th className="py-3.5 px-4">Student Name & Contact</th>
                <th className="py-3.5 px-4">Student ID</th>
                <th className="py-3.5 px-4">Department & Term</th>
                <th className="py-3.5 px-4 text-center">CGPA</th>
                <th className="py-3.5 px-4 text-center">Standing</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((s) => {
                  const safeSrc = getSafeAvatar(s.avatar);
                  const isTerminated = s.status === 'inactive';
                  const cgpaVal = Number(s.cgpa) || 3.5;

                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Avatar */}
                      <td className="py-3 px-4 text-center">
                        <div className="relative inline-flex items-center justify-center">
                          <img
                            src={safeSrc}
                            alt={s.name}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = DEFAULT_AVATAR;
                            }}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700 shadow-2xs group-hover:scale-105 transition-transform duration-200"
                          />
                          <span
                            className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                              !isTerminated ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                            title={!isTerminated ? 'Active' : 'Terminated'}
                          />
                        </div>
                      </td>

                      {/* Name & Contact */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-1.5">
                          <span>{s.name}</span>
                          {isTerminated && (
                            <span className="px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400">
                              TERMINATED
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">{s.email}</div>
                        {s.phone && <div className="text-[10px] text-slate-400">{s.phone}</div>}
                      </td>

                      {/* Student ID */}
                      <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-300 font-semibold">
                        {s.studentId || s.id.slice(0, 8)}
                      </td>

                      {/* Department & Semester */}
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        <div>{s.department}</div>
                        <div className="text-[10px] text-slate-400">{s.semester || 'Semester 6'}</div>
                      </td>

                      {/* CGPA */}
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border ${
                            cgpaVal >= 3.8
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40'
                              : cgpaVal >= 3.5
                              ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900/40'
                              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/40'
                          }`}
                        >
                          {cgpaVal.toFixed(2)}
                        </span>
                      </td>

                      {/* Standing Status */}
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

                      {/* Actions: Show Details, See Grade, Edit, Terminate, Delete */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Show Student Details */}
                          <button
                            onClick={() => setDetailsStudent(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                            title="Show Full Academic Dossier"
                          >
                            <Eye className="w-3.5 h-3.5" /> Details
                          </button>

                          {/* See Student Grade */}
                          <button
                            onClick={() => setGradeModalStudent(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-amber-700 dark:text-amber-400 hover:text-amber-800 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-amber-200 dark:border-amber-900/40"
                            title="See This Student's Grades & Transcripts"
                          >
                            <Award className="w-3.5 h-3.5 text-amber-500" /> See Grade
                          </button>

                          {/* Edit Student */}
                          <button
                            onClick={() => openEditModal(s)}
                            className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Edit Student Profile"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Terminate / Reinstate */}
                          {!isTerminated ? (
                            <button
                              onClick={() => setTerminatingStudent(s)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                              title="Terminate Student"
                            >
                              <UserX className="w-3.5 h-3.5 text-rose-500" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleReinstateStudent(s)}
                              className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                              title="Reinstate Student"
                            >
                              <RotateCcw className="w-3.5 h-3.5 text-emerald-500" />
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            onClick={() => setDeletingId(s.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Delete Permanently"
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
                    No matching student records found. Try modifying your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. STUDENT DETAILS DOSSIER MODAL */}
      {/* ========================================================================= */}
      {detailsStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400">
                  Student Academic Dossier
                </span>
              </div>
              <button
                onClick={() => setDetailsStudent(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Overview Card */}
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
              <div className="relative">
                <img
                  src={getSafeAvatar(detailsStudent.avatar)}
                  alt={detailsStudent.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = DEFAULT_AVATAR;
                  }}
                  className="w-16 h-16 rounded-2xl object-cover ring-2 ring-blue-500/20 shadow-md"
                />
                <span
                  className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                    detailsStudent.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                  title={detailsStudent.status === 'active' ? 'Active' : 'Terminated'}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {detailsStudent.name}
                  </h3>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      detailsStudent.status === 'active'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                        : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {detailsStudent.status === 'active' ? 'ACTIVE ENROLLMENT' : 'TERMINATED'}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {detailsStudent.email}
                </p>

                <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-400 flex-wrap">
                  <span className="font-mono bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                    ID: {detailsStudent.studentId || detailsStudent.id.slice(0, 10)}
                  </span>
                  <span>Campus: {detailsStudent.instituteCode || 'UNIV-TECH-2025'}</span>
                </div>
              </div>
            </div>

            {/* Academic Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Department
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">
                  {detailsStudent.department}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Academic Term
                </span>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">
                  {detailsStudent.semester || 'Semester 6'}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Cumulative CGPA
                </span>
                <span className="font-extrabold text-blue-600 dark:text-blue-400 text-sm block">
                  {detailsStudent.cgpa ? Number(detailsStudent.cgpa).toFixed(2) : '3.80'} / 4.00
                </span>
              </div>
            </div>

            {/* Contact Information */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs mb-2">
                Contact & Registration Parameters
              </h4>
              <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> Academic Email
                </span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{detailsStudent.email}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/80">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> Phone
                </span>
                <span className="font-medium text-slate-800 dark:text-slate-200">{detailsStudent.phone || 'Not recorded'}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> Enrolled Since
                </span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {detailsStudent.joinedDate ? new Date(detailsStudent.joinedDate).toLocaleDateString() : 'Active Term'}
                </span>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="pt-2 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                {/* See Grades Button */}
                <button
                  onClick={() => {
                    const st = detailsStudent;
                    setDetailsStudent(null);
                    setGradeModalStudent(st);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs shadow-amber-500/20"
                >
                  <Award className="w-3.5 h-3.5" /> See Grades & Transcript
                </button>

                {/* Edit Button */}
                <button
                  onClick={() => {
                    const st = detailsStudent;
                    setDetailsStudent(null);
                    openEditModal(st);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                </button>

                {/* Terminate or Reinstate */}
                {detailsStudent.status === 'active' ? (
                  <button
                    onClick={() => {
                      const st = detailsStudent;
                      setDetailsStudent(null);
                      setTerminatingStudent(st);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <UserX className="w-3.5 h-3.5" /> Terminate
                  </button>
                ) : (
                  <button
                    onClick={() => handleReinstateStudent(detailsStudent)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reinstate
                  </button>
                )}
              </div>

              <button
                onClick={() => setDetailsStudent(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs cursor-pointer hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. STUDENT GRADE TRANSCRIPT MODAL ("See Their Grade") */}
      {/* ========================================================================= */}
      {gradeModalStudent && (() => {
        const { tests, assignments } = getStudentGradesData(gradeModalStudent);
        const cgpa = Number(gradeModalStudent.cgpa) || 3.5;

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto space-y-6 animate-in fade-in zoom-in-95 duration-150">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    <Award className="w-3 h-3" /> Official Student Grade Record
                  </span>
                </div>
                <button
                  onClick={() => setGradeModalStudent(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Student Header Card */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-slate-50 to-blue-50/40 dark:from-slate-800/60 dark:to-blue-950/20 border border-slate-200/80 dark:border-slate-800 flex-wrap gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={getSafeAvatar(gradeModalStudent.avatar)}
                    alt={gradeModalStudent.name}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-amber-500/30"
                  />
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {gradeModalStudent.name}
                    </h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      ID: {gradeModalStudent.studentId} • {gradeModalStudent.department}
                    </div>
                    <div className="text-[11px] text-slate-400">{gradeModalStudent.semester || 'Semester 6'}</div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                    Cumulative CGPA
                  </span>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-lg font-black bg-amber-500 text-white shadow-xs">
                    {cgpa.toFixed(2)}
                    <span className="text-xs font-normal opacity-80">/ 4.00</span>
                  </div>
                </div>
              </div>

              {/* Section 1: Online Assessments / Tests */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2.5 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-blue-600" /> Assessment & Examination Scores ({tests.length})
                </h4>

                {tests.length > 0 ? (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 uppercase font-bold border-b border-slate-100 dark:border-slate-800 text-[10px]">
                        <tr>
                          <th className="py-2.5 px-3.5">Assessment</th>
                          <th className="py-2.5 px-3.5">Subject</th>
                          <th className="py-2.5 px-3.5 text-center">Score / Max</th>
                          <th className="py-2.5 px-3.5 text-center">Percentage</th>
                          <th className="py-2.5 px-3.5 text-center">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {tests.map((t) => (
                          <tr key={t.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                            <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white">
                              <div>{t.title}</div>
                              <div className="text-[10px] text-slate-400 font-mono">{t.code}</div>
                            </td>
                            <td className="py-2.5 px-3.5 text-slate-600 dark:text-slate-300">
                              {t.subject}
                            </td>
                            <td className="py-2.5 px-3.5 text-center font-bold text-slate-800 dark:text-slate-200">
                              {t.score} / {t.totalMarks}
                            </td>
                            <td className="py-2.5 px-3.5 text-center font-semibold text-blue-600 dark:text-blue-400">
                              {t.percentage}%
                            </td>
                            <td className="py-2.5 px-3.5 text-center">
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/40">
                                {t.grade}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-center text-xs text-slate-400">
                    No completed tests recorded for this term.
                  </div>
                )}
              </div>

              {/* Section 2: Coursework Assignments */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2.5 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-indigo-600" /> Coursework Assignments & Evaluations ({assignments.length})
                </h4>

                {assignments.length > 0 ? (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 uppercase font-bold border-b border-slate-100 dark:border-slate-800 text-[10px]">
                        <tr>
                          <th className="py-2.5 px-3.5">Assignment</th>
                          <th className="py-2.5 px-3.5">Marks Obtained</th>
                          <th className="py-2.5 px-3.5 text-center">Grade</th>
                          <th className="py-2.5 px-3.5">Faculty Feedback</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {assignments.map((a) => (
                          <tr key={a.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                            <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white">
                              <div>{a.title}</div>
                              <div className="text-[10px] text-slate-400">{a.subject}</div>
                            </td>
                            <td className="py-2.5 px-3.5 font-bold text-slate-800 dark:text-slate-200">
                              {a.marksObtained !== undefined ? `${a.marksObtained} / ${a.totalMarks}` : 'Graded'}
                            </td>
                            <td className="py-2.5 px-3.5 text-center">
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40">
                                {a.grade}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 text-[11px] text-slate-500 dark:text-slate-400 italic">
                              "{a.feedback}"
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-center text-xs text-slate-400">
                    No assignments evaluated yet for this student.
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="pt-2 flex items-center justify-between">
                <button
                  onClick={() => {
                    setGradeModalStudent(null);
                    navigate('/admin-grades');
                  }}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  Go to Campus Gradebook →
                </button>
                <button
                  onClick={() => setGradeModalStudent(null)}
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
      {/* 3. TERMINATE STUDENT CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {terminatingStudent && (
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
                  Revoke active standing and suspend academic access
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-xs space-y-2">
              <p className="text-slate-800 dark:text-slate-200">
                Are you sure you want to terminate enrollment for:
              </p>
              <div className="font-bold text-slate-900 dark:text-white text-sm">
                {terminatingStudent.name}
              </div>
              <div className="text-slate-500 dark:text-slate-400 text-[11px] font-mono">
                Student ID: {terminatingStudent.studentId || terminatingStudent.id} • {terminatingStudent.department}
              </div>
              <p className="text-[11px] text-rose-700 dark:text-rose-400 pt-1">
                Terminating will set this student’s account status to <strong>INACTIVE</strong> and mark them as Terminated across institutional rosters.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setTerminatingStudent(null)}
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
      {/* 4. ADD / EDIT STUDENT MODAL */}
      {/* ========================================================================= */}
      {enrollModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                {editingStudent ? 'Edit Student Profile' : 'Enroll New Student'}
              </h3>
              <button
                onClick={() => setEnrollModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="mt-4 space-y-4 text-xs">
              {/* Avatar Preset Picker */}
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                  Student Photo
                </label>
                <div className="flex items-center gap-4">
                  <img
                    src={getSafeAvatar(avatar)}
                    alt="Preview"
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-blue-500 shadow-sm shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Choose preset or supply custom image URL:
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {AVATAR_PRESETS.slice(0, 6).map((p, idx) => (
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
                  placeholder="Or paste custom photo URL..."
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="mt-2.5 w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Name & Email */}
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

              {/* Phone & Student ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Student ID
                  </label>
                  <input
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. CS-2025-091"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white font-mono focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Phone Contact
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 123-4567"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Department, Semester, CGPA */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                    Academic Term
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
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
                    CGPA
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4.00"
                    value={cgpa}
                    onChange={(e) => setCgpa(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Enrollment Status
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input
                      type="radio"
                      name="status"
                      value="active"
                      checked={status === 'active'}
                      onChange={() => setStatus('active')}
                      className="text-blue-600"
                    />
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">Active Standing</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs">
                    <input
                      type="radio"
                      name="status"
                      value="inactive"
                      checked={status === 'inactive'}
                      onChange={() => setStatus('inactive')}
                      className="text-rose-600"
                    />
                    <span className="font-semibold text-rose-600 dark:text-rose-400">Terminated / Inactive</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEnrollModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer"
                >
                  {editingStudent ? 'Save Changes' : 'Enroll Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. PERMANENT DELETE CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 text-rose-600">
              <AlertTriangle className="w-5 h-5" /> Permanent Deletion
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Are you sure you want to permanently delete this student record? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold"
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
