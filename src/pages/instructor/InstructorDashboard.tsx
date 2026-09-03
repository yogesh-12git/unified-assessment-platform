import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  Users,
  FileText,
  CheckSquare,
  Clock,
  PlusCircle,
  CheckCircle,
  ArrowUpRight,
  TrendingUp,
  Award,
  ChevronRight,
} from 'lucide-react';

export const InstructorDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { assignments, assessments, submissions, testSubmissions, users } = useData();
  const navigate = useNavigate();

  // Metrics
  const totalStudents = users.filter((u) => u.role === 'student').length;
  const myAssignments = assignments.filter((a) => a.instructorId === currentUser?.id || currentUser?.role === 'admin');
  const myAssessments = assessments.filter((a) => a.instructorId === currentUser?.id || currentUser?.role === 'admin');

  // Pending grading count
  const pendingSubmissions = submissions.filter((s) => s.status === 'submitted');

  return (
    <div className="space-y-6">
      {/* Instructor Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold mb-3 border border-indigo-500/30">
            <span>Faculty Portal</span>
            <span>•</span>
            <span>{currentUser?.department || 'Computer Science'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Professor {currentUser?.name}
          </h1>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Manage your courses, author automated coding and MCQ assessments, and review{' '}
            <strong className="text-white">{pendingSubmissions.length} pending submissions</strong> awaiting grading.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              id="instructor-create-assessment-banner-btn"
              onClick={() => navigate('/instructor-create-assessment')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Create Assessment</span>
            </button>
            <button
              id="instructor-evaluate-banner-btn"
              onClick={() => navigate('/instructor-grading')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl backdrop-blur-xs transition-colors cursor-pointer"
            >
              Grade Submissions ({pendingSubmissions.length})
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 shrink-0">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/60 px-2 py-0.5 rounded">
              Active
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Enrolled Students</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{totalStudents}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded">
              Curriculum
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Assignments</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{myAssignments.length}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 rounded-lg">
              <CheckSquare className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded">
              Configured
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Assessments</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{myAssessments.length}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-lg">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded">
              Action Req.
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Pending Grading</p>
          <p className="text-2xl sm:text-3xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">{pendingSubmissions.length}</p>
        </div>
      </div>

      {/* Quick Action Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
          Quick Faculty Operations
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            onClick={() => navigate('/instructor-create-assessment')}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 text-left transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <CheckSquare className="w-5 h-5 text-blue-600" />
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
            </div>
            <div className="mt-2 font-bold text-xs text-slate-900 dark:text-white">
              Author Assessment
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Build MCQ, Coding, or Essay test
            </div>
          </button>

          <button
            onClick={() => navigate('/instructor-assignments')}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 text-left transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <FileText className="w-5 h-5 text-indigo-600" />
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
            </div>
            <div className="mt-2 font-bold text-xs text-slate-900 dark:text-white">
              Create Assignment
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Publish project guidelines & rubrics
            </div>
          </button>

          <button
            onClick={() => navigate('/instructor-grading')}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/30 text-left transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <Award className="w-5 h-5 text-emerald-600" />
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
            </div>
            <div className="mt-2 font-bold text-xs text-slate-900 dark:text-white">
              Evaluate Submissions
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Rubric scoring & written feedback
            </div>
          </button>
        </div>
      </div>

      {/* Submissions to Grade & Active Course Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Submissions Queue */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Submissions Awaiting Grading
              </h3>
              <p className="text-xs text-slate-500">Student submissions ready for review</p>
            </div>
            <button
              onClick={() => navigate('/instructor-grading')}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              All queue <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {pendingSubmissions.length > 0 ? (
              pendingSubmissions.slice(0, 4).map((sub) => {
                const asg = assignments.find((a) => a.id === sub.assignmentId);
                return (
                  <div
                    key={sub.id}
                    className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {sub.studentName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {asg?.title || 'Assignment'} • {sub.fileName}
                      </div>
                    </div>

                    <button
                      onClick={() => navigate('/instructor-grading')}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      Grade
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                All submissions have been evaluated!
              </div>
            )}
          </div>
        </div>

        {/* Recently Created Assessments */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Active Assessment Modules
              </h3>
              <p className="text-xs text-slate-500">Online tests and question banks</p>
            </div>
            <button
              onClick={() => navigate('/instructor-create-assessment')}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              New test <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {myAssessments.slice(0, 4).map((test) => (
              <div
                key={test.id}
                className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {test.title}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {test.subject} • {test.questions.length} Questions • {test.durationMinutes}m
                  </div>
                </div>

                <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                  Published
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
