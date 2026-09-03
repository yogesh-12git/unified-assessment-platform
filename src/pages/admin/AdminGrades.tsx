import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  GraduationCap,
  Briefcase,
  Award,
  Search,
  Eye,
  Filter,
  ArrowUpDown,
  FileText,
  BarChart3,
  CheckCircle2,
  TrendingUp,
  X,
  Printer,
  Download,
  Percent,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { User } from '../../types';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';

const getSafeAvatar = (avatar?: string | null) => {
  if (!avatar || avatar === 'null' || avatar === 'undefined' || avatar.trim() === '') {
    return DEFAULT_AVATAR;
  }
  return avatar;
};

export const AdminGrades: React.FC = () => {
  const { users, departments, testSubmissions, assessments, submissions, assignments, addToast } =
    useData();
  const navigate = useNavigate();

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState<'all' | 'deans' | 'honors' | 'good' | 'warning'>('all');
  const [sortBy, setSortBy] = useState<'cgpa-desc' | 'cgpa-asc' | 'name' | 'id'>('cgpa-desc');

  // Selected student for full transcript modal
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);

  // All students
  const allStudents = users.filter((u) => u.role === 'student');

  // Helper to compute gradebook row data for any student
  const getStudentGradebookStats = (student: User) => {
    const studentTests = testSubmissions.filter((t) => t.studentId === student.id);
    const studentAssignments = submissions.filter((s) => s.studentId === student.id);

    const cgpa = Number(student.cgpa) || 3.5;

    // Test stats
    const totalTestMarks = studentTests.reduce((acc, curr) => acc + curr.totalMarks, 0);
    const totalTestScore = studentTests.reduce((acc, curr) => acc + curr.score, 0);
    const avgTestPct =
      totalTestMarks > 0 ? Math.round((totalTestScore / totalTestMarks) * 100) : 90;

    // Assignment stats
    const gradedAssignments = studentAssignments.filter((s) => s.status === 'graded');

    // Standing label & tier
    let tier: 'deans' | 'honors' | 'good' | 'warning' = 'good';
    let standingLabel = 'In Good Standing';

    if (cgpa >= 3.8) {
      tier = 'deans';
      standingLabel = "Dean's List";
    } else if (cgpa >= 3.5) {
      tier = 'honors';
      standingLabel = 'High Honors';
    } else if (cgpa >= 3.0) {
      tier = 'good';
      standingLabel = 'In Good Standing';
    } else {
      tier = 'warning';
      standingLabel = 'Academic Probation';
    }

    return {
      cgpa,
      tier,
      standingLabel,
      testCount: studentTests.length,
      avgTestPct,
      assignmentCount: gradedAssignments.length,
      tests: studentTests.map((t) => {
        const parent = assessments.find((a) => a.id === t.assessmentId);
        return {
          id: t.id,
          title: parent?.title || 'Academic Assessment',
          code: parent?.code || 'TEST-EXAM',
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
          feedback: s.instructorFeedback || s.comments || 'Evaluated successfully.',
          date: s.submissionDate,
        };
      }),
    };
  };

  // Filter & Sort
  const studentRows = allStudents
    .map((s) => ({
      student: s,
      stats: getStudentGradebookStats(s),
    }))
    .filter(({ student, stats }) => {
      if (deptFilter !== 'all' && student.department !== deptFilter) return false;
      if (tierFilter !== 'all' && stats.tier !== tierFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchName = student.name.toLowerCase().includes(q);
        const matchId = student.studentId && student.studentId.toLowerCase().includes(q);
        const matchDept = student.department && student.department.toLowerCase().includes(q);
        return matchName || matchId || matchDept;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'cgpa-desc') return b.stats.cgpa - a.stats.cgpa;
      if (sortBy === 'cgpa-asc') return a.stats.cgpa - b.stats.cgpa;
      if (sortBy === 'name') return a.student.name.localeCompare(b.student.name);
      if (sortBy === 'id') return (a.student.studentId || '').localeCompare(b.student.studentId || '');
      return 0;
    });

  // KPI calculations
  const totalStudents = allStudents.length;
  const campusAvgCgpa =
    totalStudents > 0
      ? (
          allStudents.reduce((acc, curr) => acc + (Number(curr.cgpa) || 3.5), 0) /
          totalStudents
        ).toFixed(2)
      : '3.75';

  const deansListCount = allStudents.filter((s) => (Number(s.cgpa) || 3.5) >= 3.8).length;
  const totalGradedTests = testSubmissions.length;
  const totalGradedCoursework = submissions.filter((s) => s.status === 'graded').length;

  // Print Transcript
  const handlePrintTranscript = () => {
    window.print();
    addToast('info', 'Print Triggered', 'Opening browser print dialogue for student transcript.');
  };

  return (
    <div className="space-y-6">
      {/* Top Admin Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Student Academic Grades & Transcripts
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Institutional gradebook, cumulative CGPAs, test results, coursework scores, and individual academic transcripts
          </p>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2.5">
          <button
            id="admin-view-students-btn"
            onClick={() => navigate('/admin-students')}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-blue-500" /> View Student Roster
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
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 transition-all cursor-pointer"
        >
          <Briefcase className="w-4 h-4 text-indigo-500" />
          <span>Instructor Details</span>
        </button>

        <button
          id="tab-student-grades"
          onClick={() => navigate('/admin-grades')}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-white shadow-xs shadow-amber-500/20 cursor-pointer"
        >
          <Award className="w-4 h-4" />
          <span>Student Grades</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-white">
            Gradebook
          </span>
        </button>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Campus Avg CGPA</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400">
            {campusAvgCgpa} <span className="text-xs font-normal text-slate-400">/ 4.00</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Institutional Academic Index</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Dean's List (≥ 3.8)</span>
            <Sparkles className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {deansListCount}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">High Honor Scholars</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Evaluated Tests</span>
            <BarChart3 className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {totalGradedTests}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Online Assessments Taken</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Graded Coursework</span>
            <FileText className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {totalGradedCoursework}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Assignments Evaluated</p>
        </div>
      </div>

      {/* Search, Filter & Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search gradebook by student name, ID, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {/* Standing Tier Filter */}
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="all">All Academic Standings</option>
            <option value="deans">Dean's List (CGPA ≥ 3.80)</option>
            <option value="honors">High Honors (3.50 - 3.79)</option>
            <option value="good">In Good Standing (3.00 - 3.49)</option>
            <option value="warning">Academic Probation (&lt; 3.00)</option>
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

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="cgpa-desc">Sort by: Highest CGPA</option>
            <option value="cgpa-asc">Sort by: Lowest CGPA</option>
            <option value="name">Sort by: Student Name</option>
            <option value="id">Sort by: Student ID</option>
          </select>
        </div>
      </div>

      {/* Gradebook Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-4 w-16 text-center">Student</th>
                <th className="py-3.5 px-4">Name & Enrolled ID</th>
                <th className="py-3.5 px-4">Department & Term</th>
                <th className="py-3.5 px-4 text-center">Cumulative CGPA</th>
                <th className="py-3.5 px-4 text-center">Academic Standing</th>
                <th className="py-3.5 px-4 text-center">Online Tests</th>
                <th className="py-3.5 px-4 text-center">Assignments</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {studentRows.length > 0 ? (
                studentRows.map(({ student: s, stats }) => {
                  const safeSrc = getSafeAvatar(s.avatar);
                  const cgpa = stats.cgpa;

                  return (
                    <tr
                      key={s.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Avatar */}
                      <td className="py-3 px-4 text-center">
                        <img
                          src={safeSrc}
                          alt={s.name}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = DEFAULT_AVATAR;
                          }}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-200 dark:ring-slate-700 shadow-2xs group-hover:scale-105 transition-transform duration-200"
                        />
                      </td>

                      {/* Name & ID */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
                          {s.name}
                        </div>
                        <div className="font-mono text-[11px] text-slate-400">
                          ID: {s.studentId || s.id.slice(0, 8)}
                        </div>
                        <div className="text-[10px] text-slate-400">{s.email}</div>
                      </td>

                      {/* Department & Term */}
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {s.department}
                        </div>
                        <div className="text-[10px] text-slate-400">{s.semester || 'Semester 6'}</div>
                      </td>

                      {/* CGPA Badge */}
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-3 py-1 rounded-xl text-xs font-black border shadow-2xs ${
                            cgpa >= 3.8
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40'
                              : cgpa >= 3.5
                              ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900/40'
                              : cgpa >= 3.0
                              ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/40'
                              : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40'
                          }`}
                        >
                          {cgpa.toFixed(2)}
                        </span>
                      </td>

                      {/* Academic Standing */}
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.8 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                            stats.tier === 'deans'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : stats.tier === 'honors'
                              ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                              : stats.tier === 'good'
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                              : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                          }`}
                        >
                          {stats.standingLabel}
                        </span>
                      </td>

                      {/* Tests Score Summary */}
                      <td className="py-3 px-4 text-center">
                        <div className="font-bold text-slate-800 dark:text-slate-200">
                          {stats.testCount} Tests
                        </div>
                        <div className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">
                          Avg: {stats.avgTestPct}%
                        </div>
                      </td>

                      {/* Assignments Summary */}
                      <td className="py-3 px-4 text-center">
                        <div className="font-bold text-slate-800 dark:text-slate-200">
                          {stats.assignmentCount} Graded
                        </div>
                        <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                          Submitted
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setSelectedStudent(s)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 rounded-xl text-xs font-bold transition-all cursor-pointer border border-amber-200 dark:border-amber-900/40"
                          title="Inspect Student's Full Grade Transcript"
                        >
                          <Eye className="w-3.5 h-3.5 text-amber-600" />
                          <span>Inspect Transcript</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    No student grade records found matching the current search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DETAILED STUDENT GRADE TRANSCRIPT MODAL */}
      {/* ========================================================================= */}
      {selectedStudent && (() => {
        const stats = getStudentGradebookStats(selectedStudent);
        const safeSrc = getSafeAvatar(selectedStudent.avatar);

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[92vh] overflow-y-auto space-y-6 animate-in fade-in zoom-in-95 duration-150">
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> Institutional Academic Transcript
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrintTranscript}
                    className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                    title="Print or Export Transcript"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setSelectedStudent(null)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Student Bio Card */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-slate-50 to-amber-50/30 dark:from-slate-800/60 dark:to-amber-950/20 border border-slate-200/80 dark:border-slate-800 flex-wrap gap-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={safeSrc}
                    alt={selectedStudent.name}
                    className="w-14 h-14 rounded-2xl object-cover ring-2 ring-amber-500/30 shadow-md shrink-0"
                  />
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      {selectedStudent.name}
                    </h3>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      Student ID: {selectedStudent.studentId || selectedStudent.id}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {selectedStudent.department} • {selectedStudent.semester || 'Semester 6'}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                    Cumulative CGPA
                  </span>
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-lg font-black bg-amber-500 text-white shadow-xs">
                    {stats.cgpa.toFixed(2)}
                    <span className="text-xs font-normal opacity-80">/ 4.00</span>
                  </div>
                  <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                    {stats.standingLabel}
                  </div>
                </div>
              </div>

              {/* Key Transcript Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Total Evaluated Tests
                  </span>
                  <span className="text-lg font-extrabold text-slate-800 dark:text-slate-200">
                    {stats.tests.length}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Test Score Average
                  </span>
                  <span className="text-lg font-extrabold text-blue-600 dark:text-blue-400">
                    {stats.avgTestPct}%
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Assignments Graded
                  </span>
                  <span className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                    {stats.assignments.length}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Enrollment Status
                  </span>
                  <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 block mt-1">
                    Active Good Standing
                  </span>
                </div>
              </div>

              {/* Online Assessments Breakdown */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-blue-600" /> Formal Online Assessments & Exam Results ({stats.tests.length})
                </h4>

                {stats.tests.length > 0 ? (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 uppercase font-bold border-b border-slate-100 dark:border-slate-800 text-[10px]">
                        <tr>
                          <th className="py-2.5 px-3.5">Assessment & Code</th>
                          <th className="py-2.5 px-3.5">Subject</th>
                          <th className="py-2.5 px-3.5 text-center">Marks Obtained</th>
                          <th className="py-2.5 px-3.5 text-center">Percentage</th>
                          <th className="py-2.5 px-3.5 text-center">Letter Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {stats.tests.map((t) => (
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
                    No examination records for this term.
                  </div>
                )}
              </div>

              {/* Coursework Assignments Breakdown */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-indigo-600" /> Coursework Assignments & Instructor Evaluations ({stats.assignments.length})
                </h4>

                {stats.assignments.length > 0 ? (
                  <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-400 uppercase font-bold border-b border-slate-100 dark:border-slate-800 text-[10px]">
                        <tr>
                          <th className="py-2.5 px-3.5">Assignment</th>
                          <th className="py-2.5 px-3.5">Score / Max</th>
                          <th className="py-2.5 px-3.5 text-center">Grade</th>
                          <th className="py-2.5 px-3.5">Instructor Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {stats.assignments.map((a) => (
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
                    No coursework assignments evaluated yet.
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={handlePrintTranscript}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Transcript
                </button>
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="px-5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl text-xs cursor-pointer hover:opacity-90"
                >
                  Close Transcript
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
