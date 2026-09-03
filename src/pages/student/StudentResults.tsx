import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  Award,
  TrendingUp,
  BarChart3,
  Calendar,
  CheckCircle2,
  FileText,
  Clock,
  X,
  MessageSquare,
  HelpCircle,
  Percent,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';
import { AssessmentSubmission } from '../../types';

export const StudentResults: React.FC = () => {
  const { currentUser } = useAuth();
  const { testSubmissions, assessments, submissions, assignments } = useData();

  const [selectedSub, setSelectedSub] = useState<AssessmentSubmission | null>(null);

  // Student's completed test submissions
  const myTestSubmissions = testSubmissions.filter((s) => s.studentId === currentUser?.id);
  const myGradedAssignments = submissions.filter(
    (s) => s.studentId === currentUser?.id && s.status === 'graded'
  );

  // Calculate overall performance
  const totalTestMarks = myTestSubmissions.reduce((acc, curr) => acc + curr.totalMarks, 0);
  const totalScoreScored = myTestSubmissions.reduce((acc, curr) => acc + curr.score, 0);
  const avgPercentage = totalTestMarks > 0 ? Math.round((totalScoreScored / totalTestMarks) * 100) : 92;

  // Chart data: Test performance
  const chartData = myTestSubmissions.map((sub) => {
    const parentTest = assessments.find((t) => t.id === sub.assessmentId);
    return {
      name: parentTest?.code || 'Test',
      title: parentTest?.title || 'Assessment',
      score: sub.score,
      total: sub.totalMarks,
      percentage: sub.percentage,
      grade: sub.grade,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Academic Performance & Transcripts
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Detailed assessment scorecards, automated rubrics, and faculty evaluations
        </p>
      </div>

      {/* Summary Score Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">
            Average Score
          </div>
          <div className="text-3xl font-black text-blue-600 dark:text-blue-400">
            {avgPercentage}%
          </div>
          <div className="text-xs text-slate-400 mt-1">Across all completed tests</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">
            Overall Grade
          </div>
          <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
            A+
          </div>
          <div className="text-xs text-slate-400 mt-1">Cumulative Grade Standing</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">
            Evaluated Tests
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white">
            {myTestSubmissions.length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Official proctored sessions</div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">
            Graded Projects
          </div>
          <div className="text-3xl font-black text-purple-600 dark:text-purple-400">
            {myGradedAssignments.length}
          </div>
          <div className="text-xs text-slate-400 mt-1">Assignments with feedback</div>
        </div>
      </div>

      {/* Performance Analytics Recharts Graph */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Assessment Performance Trend
            </h3>
            <p className="text-xs text-slate-500">Percentage marks achieved across test codes</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="w-3 h-3 rounded-full bg-blue-600"></span>
            <span className="text-slate-600 dark:text-slate-400">Score (%)</span>
          </div>
        </div>

        <div className="h-64 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white text-xs p-3 rounded-xl shadow-xl">
                          <p className="font-bold">{data.title}</p>
                          <p className="text-slate-300 mt-1">Score: {data.score} / {data.total} ({data.percentage}%)</p>
                          <p className="text-emerald-400 font-bold">Grade: {data.grade}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="percentage" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-400">
              No completed assessment data yet.
            </div>
          )}
        </div>
      </div>

      {/* Assessment History Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Online Assessment History
          </h3>
          <p className="text-xs text-slate-500">Full record of proctored exam attempts</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-5">Assessment</th>
                <th className="py-3.5 px-4">Subject</th>
                <th className="py-3.5 px-4">Completed Date</th>
                <th className="py-3.5 px-4">Score</th>
                <th className="py-3.5 px-4">Percentage</th>
                <th className="py-3.5 px-4">Grade</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {myTestSubmissions.map((sub) => {
                const test = assessments.find((t) => t.id === sub.assessmentId);
                return (
                  <tr key={sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {test?.title || 'Online Assessment'}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">{test?.code}</div>
                    </td>
                    <td className="py-4 px-4 text-slate-600 dark:text-slate-300">
                      {test?.subject || 'Engineering'}
                    </td>
                    <td className="py-4 px-4 text-slate-500">
                      {new Date(sub.submittedAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {sub.score} / {sub.totalMarks}
                    </td>
                    <td className="py-4 px-4 font-semibold text-blue-600 dark:text-blue-400">
                      {sub.percentage}%
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                        {sub.grade}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => setSelectedSub(sub)}
                        className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 text-slate-700 dark:text-slate-300 rounded-lg font-bold transition-colors cursor-pointer"
                      >
                        Review Scorecard
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Graded Assignments Review */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
          Coursework & Project Grades
        </h3>
        <div className="space-y-3">
          {myGradedAssignments.map((sub) => {
            const asg = assignments.find((a) => a.id === sub.assignmentId);
            return (
              <div
                key={sub.id}
                className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                    {asg?.title || 'Assignment'}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {asg?.subject} • Evaluated: {new Date(sub.submissionDate).toLocaleDateString()}
                  </p>
                  {sub.instructorFeedback && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 italic bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800">
                      "{sub.instructorFeedback}"
                    </p>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                    {sub.marksObtained} / {sub.totalMarks}
                  </div>
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-400">
                    Grade: {sub.grade}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Scorecard Modal */}
      {selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Assessment Scorecard & Analysis
                </h3>
                <p className="text-xs text-slate-500">
                  Completed on {new Date(selectedSub.submittedAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedSub(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl text-center">
                <div>
                  <div className="text-xs text-slate-400">Score</div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedSub.score} / {selectedSub.totalMarks}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Percentage</div>
                  <div className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                    {selectedSub.percentage}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Final Grade</div>
                  <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {selectedSub.grade}
                  </div>
                </div>
              </div>

              {selectedSub.instructorFeedback && (
                <div className="p-3.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-2xl text-xs text-blue-900 dark:text-blue-200">
                  <div className="font-bold mb-1">Evaluator Feedback:</div>
                  <p>{selectedSub.instructorFeedback}</p>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Question Responses
                </h4>
                <div className="space-y-2">
                  {selectedSub.answers.map((ans, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-xs flex justify-between items-center"
                    >
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          Question {idx + 1}
                        </span>
                        <div className="text-[11px] text-slate-400 truncate max-w-xs">
                          Submitted: {ans.answer || '(No answer)'}
                        </div>
                      </div>
                      <div className="text-right font-bold text-emerald-600 dark:text-emerald-400">
                        +{ans.marksObtained} Marks
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedSub(null)}
                  className="px-5 py-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded-xl"
                >
                  Close Review
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
