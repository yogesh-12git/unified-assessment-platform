import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  FileText,
  CheckSquare,
  Clock,
  Award,
  ArrowUpRight,
  Calendar,
  AlertCircle,
  Play,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { Assessment } from '../../types';
import { ActiveAssessmentModal } from '../../components/assessment/ActiveAssessmentModal';

export const StudentDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { assignments, assessments, submissions, testSubmissions, notifications } = useData();
  const navigate = useNavigate();

  const [activeTest, setActiveTest] = useState<Assessment | null>(null);

  // Student specific calculations
  const mySubmissions = submissions.filter((s) => s.studentId === currentUser?.id);
  const myTestSubmissions = testSubmissions.filter((s) => s.studentId === currentUser?.id);

  // Open assignments not yet submitted
  const submittedAssignmentIds = new Set(mySubmissions.map((s) => s.assignmentId));
  const pendingAssignments = assignments.filter(
    (a) => a.status === 'open' && !submittedAssignmentIds.has(a.id)
  );

  // Active or upcoming tests
  const completedTestIds = new Set(myTestSubmissions.map((s) => s.assessmentId));
  const availableTests = assessments.filter(
    (a) => a.isPublished && !completedTestIds.has(a.id)
  );

  const completedCount = mySubmissions.filter((s) => s.status === 'graded').length + myTestSubmissions.length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold mb-3 border border-blue-500/30">
            <span>{currentUser?.department || 'Computer Science'}</span>
            <span>•</span>
            <span>{currentUser?.semester || 'Semester 6'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {currentUser?.name}!
          </h1>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            You have <strong className="text-white">{pendingAssignments.length} pending assignments</strong> and{' '}
            <strong className="text-white">{availableTests.length} upcoming online tests</strong> scheduled this week.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              id="student-view-tests-btn"
              onClick={() => navigate('/student-assessments')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>View Online Tests</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              id="student-view-assignments-btn"
              onClick={() => navigate('/student-assignments')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl backdrop-blur-xs transition-colors cursor-pointer"
            >
              Submit Assignments
            </button>
          </div>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 shrink-0">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded">
              {pendingAssignments.length} Due
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Assignments</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{assignments.length}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 rounded-lg">
              <CheckSquare className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded">
              Live
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Online Tests</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{availableTests.length}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-lg">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/60 px-2 py-0.5 rounded">
              Recorded
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Completed</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{completedCount}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-lg">
              <Award className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/60 px-2 py-0.5 rounded">
              Top 5%
            </span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Cumulative GPA</p>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-0.5">{currentUser?.cgpa?.toFixed(2) || '3.86'}</p>
        </div>
      </div>

      {/* Main Grid: Active Tests & Pending Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Online Tests & Assignments */}
        <div className="lg:col-span-2 space-y-6">
          {/* Upcoming Online Tests Section */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Active & Upcoming Online Assessments
                </h3>
                <p className="text-xs text-slate-500">Timed assessments with automated evaluation</p>
              </div>
              <button
                onClick={() => navigate('/student-assessments')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {availableTests.slice(0, 3).map((test) => (
                <div
                  key={test.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/40 dark:hover:border-blue-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-800/30"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 uppercase">
                        {test.type}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {test.title}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-3">
                      <span>{test.subject}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {test.durationMinutes} mins
                      </span>
                      <span>•</span>
                      <span>{test.totalMarks} Marks</span>
                    </div>
                  </div>

                  <button
                    id={`start-test-btn-${test.id}`}
                    onClick={() => setActiveTest(test)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> Start Test
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Assignments Section */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Pending Coursework & Submissions
                </h3>
                <p className="text-xs text-slate-500">Submit your projects and code solutions before deadline</p>
              </div>
              <button
                onClick={() => navigate('/student-assignments')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                View all <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {pendingAssignments.slice(0, 4).map((asg) => (
                <div
                  key={asg.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {asg.title}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {asg.subject} • Instructor: {asg.instructorName}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                        {new Date(asg.deadline).toLocaleDateString()}
                      </div>
                      <div className="text-[10px] text-slate-400">{asg.totalMarks} Marks</div>
                    </div>
                    <button
                      onClick={() => navigate('/student-assignments')}
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                      title="Upload Submission"
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Recent Notifications & Quick Help */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3 flex items-center justify-between">
              <span>Campus Bulletins</span>
              <button
                onClick={() => navigate('/student-notifications')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                All
              </button>
            </h3>

            <div className="space-y-3">
              {notifications.slice(0, 4).map((notif) => (
                <div
                  key={notif.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs"
                >
                  <div className="font-bold text-slate-900 dark:text-slate-100 mb-1">
                    {notif.title}
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {notif.message}
                  </p>
                  <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between">
                    <span>{notif.senderName}</span>
                    <span>{new Date(notif.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/60 rounded-2xl p-5 text-xs text-blue-900 dark:text-blue-200">
            <h4 className="font-bold mb-1 flex items-center gap-1.5 text-sm text-blue-700 dark:text-blue-300">
              <AlertCircle className="w-4 h-4" /> Examination Policy
            </h4>
            <p className="leading-relaxed opacity-90">
              Tests have autosave enabled. In the event of network disruption, your responses are securely preserved locally and can be resumed.
            </p>
          </div>
        </div>
      </div>

      {/* Active Assessment Modal Engine */}
      {activeTest && currentUser && (
        <ActiveAssessmentModal
          assessment={activeTest}
          student={currentUser}
          onClose={() => setActiveTest(null)}
          onSubmitted={() => {
            setActiveTest(null);
            navigate('/student-results');
          }}
        />
      )}
    </div>
  );
};
