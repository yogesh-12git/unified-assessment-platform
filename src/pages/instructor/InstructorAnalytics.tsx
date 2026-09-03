import React from 'react';
import { useData } from '../../context/DataContext';
import {
  TrendingUp,
  Award,
  Users,
  CheckCircle2,
  XCircle,
  BarChart3,
  PieChart as PieIcon,
  ArrowUpRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

export const InstructorAnalytics: React.FC = () => {
  const { testSubmissions, users, assessments } = useData();

  const students = users.filter((u) => u.role === 'student');

  // Compute metrics
  const totalSubmissions = testSubmissions.length;
  const totalPassed = testSubmissions.filter((s) => s.percentage >= 50).length;
  const passRate = totalSubmissions > 0 ? Math.round((totalPassed / totalSubmissions) * 100) : 94;
  const failRate = 100 - passRate;

  const totalScoreSum = testSubmissions.reduce((acc, s) => acc + s.score, 0);
  const totalMarksSum = testSubmissions.reduce((acc, s) => acc + s.totalMarks, 0);
  const classAvgScore = totalMarksSum > 0 ? Math.round((totalScoreSum / totalMarksSum) * 100) : 84;

  // Pass vs Fail Pie Chart Data
  const passFailData = [
    { name: 'Passing (≥50%)', value: totalPassed, color: '#10b981' },
    { name: 'Failing (<50%)', value: totalSubmissions - totalPassed, color: '#f43f5e' },
  ];

  // Subject-wise performance data
  const subjectPerformance = [
    { subject: 'Algorithms', avg: 88, students: 48 },
    { subject: 'Operating Systems', avg: 82, students: 42 },
    { subject: 'Computer Networks', avg: 79, students: 39 },
    { subject: 'Database Systems', avg: 85, students: 51 },
    { subject: 'Web Architecture', avg: 91, students: 45 },
  ];

  // Top performing students leaderboard
  const topStudents = [...students]
    .sort((a, b) => (b.cgpa || 0) - (a.cgpa || 0))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Cohort Performance & Assessment Analytics
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Detailed institutional insights into student outcomes, passing rates, and distribution curves
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Class Average Score
          </div>
          <div className="text-3xl font-black text-blue-600 dark:text-blue-400">
            {classAvgScore}%
          </div>
          <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <span>+3.2% from prior semester</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Passing Rate
          </div>
          <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
            {passRate}%
          </div>
          <div className="text-xs text-slate-400 mt-1">Across all examined cohorts</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Fail Rate
          </div>
          <div className="text-3xl font-black text-rose-500">
            {failRate}%
          </div>
          <div className="text-xs text-slate-400 mt-1">Requiring remedial tutoring</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Completed Assessments
          </div>
          <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
            {totalSubmissions}
          </div>
          <div className="text-xs text-slate-400 mt-1">Recorded submissions</div>
        </div>
      </div>

      {/* Visual Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subject-Wise Performance BarChart (2 cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Subject-Wise Class Average Performance
              </h3>
              <p className="text-xs text-slate-500">Comparative mean scores across curricular departments</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
              <span className="w-3 h-3 rounded-full bg-blue-600"></span>
              <span>Avg Score (%)</span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white text-xs p-3 rounded-xl shadow-xl">
                          <p className="font-bold">{data.subject}</p>
                          <p className="text-blue-400 mt-1">Mean Score: {data.avg}%</p>
                          <p className="text-slate-300">Cohort Size: {data.students} students</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="avg" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pass vs Fail Donut Chart (1 col) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Pass / Fail Ratio
            </h3>
            <p className="text-xs text-slate-500">Distribution of passing vs remediation thresholds</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={passFailData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {passFailData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Passing Grade
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{passRate}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Needs Review
              </span>
              <span className="font-bold text-slate-900 dark:text-white">{failRate}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top Performing Students Leaderboard */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Top Performing Students Leaderboard
            </h3>
            <p className="text-xs text-slate-500">Distinction cohort recognized for consistent academic excellence</p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center gap-1">
            <Award className="w-3.5 h-3.5" /> Dean's Honor Roll
          </span>
        </div>

        <div className="space-y-3">
          {topStudents.map((stu, idx) => (
            <div
              key={stu.id}
              className="p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs ${
                    idx === 0
                      ? 'bg-amber-500 text-white shadow-xs'
                      : idx === 1
                      ? 'bg-slate-400 text-white'
                      : idx === 2
                      ? 'bg-amber-700 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  #{idx + 1}
                </div>
                <img
                  src={
                    stu.avatar ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
                  }
                  alt={stu.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {stu.name}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {stu.department} • Roll No: {stu.studentId}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                  {stu.cgpa?.toFixed(2)} CGPA
                </div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase">
                  Semester Standing: 1st
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
