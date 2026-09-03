import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import {
  FileText,
  Download,
  Activity,
  BarChart3,
  Calendar,
  ShieldCheck,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';

export const AdminReports: React.FC = () => {
  const { logs, departments, testSubmissions, assessments, addToast } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedActionFilter, setSelectedActionFilter] = useState<string>('all');

  // Comparative departmental pass rates
  const departmentStats = [
    { name: 'CS', fullName: 'Computer Science', passRate: 95, avgScore: 88, activeAssessments: 14 },
    { name: 'SE', fullName: 'Software Engineering', passRate: 92, avgScore: 84, activeAssessments: 10 },
    { name: 'IT', fullName: 'Information Tech', passRate: 89, avgScore: 79, activeAssessments: 8 },
    { name: 'AI', fullName: 'Artificial Intelligence', passRate: 96, avgScore: 91, activeAssessments: 12 },
    { name: 'EE', fullName: 'Electrical Engineering', passRate: 86, avgScore: 76, activeAssessments: 6 },
  ];

  const filteredLogs = logs.filter((log) => {
    if (selectedActionFilter !== 'all' && !log.action.toLowerCase().includes(selectedActionFilter)) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        log.action.toLowerCase().includes(q) ||
        log.userName.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleExportCSV = () => {
    // Generate CSV content
    const headers = ['Timestamp', 'Action', 'Initiator', 'Role', 'Details'];
    const rows = filteredLogs.map((l) => [
      `"${new Date(l.timestamp).toLocaleString()}"`,
      `"${l.action}"`,
      `"${l.userName}"`,
      `"${l.userRole}"`,
      `"${l.details}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `unified_audit_log_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', 'Report Exported', 'Downloaded audit logs in CSV format.');
  };

  const handleExportAssessmentScores = () => {
    const headers = ['Assessment', 'Student Name', 'Score', 'Total Marks', 'Percentage', 'Grade', 'Date'];
    const rows = testSubmissions.map((s) => {
      const parent = assessments.find((a) => a.id === s.assessmentId);
      return [
        `"${parent?.title || 'Exam'}"`,
        `"${s.studentName}"`,
        s.score,
        s.totalMarks,
        `"${s.percentage}%"`,
        `"${s.grade}"`,
        `"${new Date(s.submittedAt).toLocaleDateString()}"`,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `assessment_master_scorecard_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', 'Transcripts Exported', 'Master assessment scorecard downloaded.');
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Institutional Reports & Audit Logs
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Official assessment transcripts, security audit logs, and cross-department performance benchmarks
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportAssessmentScores}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-xs font-bold text-slate-700 dark:text-slate-300 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" /> Export Scorecards
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs shadow-blue-600/20 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export Audit Trail
          </button>
        </div>
      </div>

      {/* Cross-Department Comparison Graph */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Cross-Department Assessment Benchmarks
            </h3>
            <p className="text-xs text-slate-500">Comparative pass rates and average assessment scores</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
              <span className="w-3 h-3 rounded-full bg-blue-600"></span> Pass Rate (%)
            </span>
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span> Mean Score (%)
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={departmentStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white text-xs p-3 rounded-xl shadow-xl">
                        <p className="font-bold">{d.fullName}</p>
                        <p className="text-blue-400 mt-1">Pass Rate: {d.passRate}%</p>
                        <p className="text-emerald-400">Mean Score: {d.avgScore}%</p>
                        <p className="text-slate-400">Assessments: {d.activeAssessments}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="passRate" fill="#2563eb" radius={[6, 6, 0, 0]} />
              <Bar dataKey="avgScore" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Audit Log Table & Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              System Audit Trail ({filteredLogs.length})
            </h3>
            <p className="text-xs text-slate-500">Tamper-evident log of administrative & student operations</p>
          </div>

          <div className="flex gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search audit trail..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
              />
            </div>

            <select
              value={selectedActionFilter}
              onChange={(e) => setSelectedActionFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
            >
              <option value="all">All Actions</option>
              <option value="submission">Submissions</option>
              <option value="assessment">Assessments</option>
              <option value="evaluation">Grading</option>
              <option value="login">Authentication</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-5">Timestamp</th>
                <th className="py-3.5 px-4">Event Action</th>
                <th className="py-3.5 px-4">Initiating User</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-5">Event Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-5 text-slate-500 font-mono text-[11px]">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">
                    {log.action}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                    {log.userName}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        log.userRole === 'admin'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400'
                          : log.userRole === 'instructor'
                          ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400'
                      }`}
                    >
                      {log.userRole}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-slate-600 dark:text-slate-400">
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
