import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  Award,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  FileCode,
  Download,
  X,
  MessageSquare,
  Sparkles,
  Save,
  User,
} from 'lucide-react';
import { AssignmentSubmission } from '../../types';

export const InstructorGrading: React.FC = () => {
  const { currentUser } = useAuth();
  const { assignments, submissions, gradeAssignmentSubmission, addToast } = useData();

  const [filterAssignmentId, setFilterAssignmentId] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'submitted' | 'graded'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected submission for active evaluation modal
  const [activeSub, setActiveSub] = useState<AssignmentSubmission | null>(null);

  // Form states for grading modal
  const [marks, setMarks] = useState<number>(90);
  const [letterGrade, setLetterGrade] = useState<string>('A');
  const [feedback, setFeedback] = useState<string>('');
  const [rubricScores, setRubricScores] = useState<{ criterion: string; maxScore: number; score: number }[]>([
    { criterion: 'Algorithm Correctness & Logic', maxScore: 40, score: 38 },
    { criterion: 'Code Quality & Design Patterns', maxScore: 30, score: 27 },
    { criterion: 'Unit Testing & Documentation', maxScore: 30, score: 25 },
  ]);

  const openEvaluation = (sub: AssignmentSubmission) => {
    setActiveSub(sub);
    setMarks(sub.marksObtained || 88);
    setLetterGrade(sub.grade || 'A');
    setFeedback(sub.instructorFeedback || 'Strong execution with clean code organization.');
    if (sub.rubricScores && sub.rubricScores.length > 0) {
      setRubricScores(sub.rubricScores);
    } else {
      setRubricScores([
        { criterion: 'Algorithm Correctness & Logic', maxScore: 40, score: 38 },
        { criterion: 'Code Quality & Design Patterns', maxScore: 30, score: 27 },
        { criterion: 'Unit Testing & Documentation', maxScore: 30, score: 25 },
      ]);
    }
  };

  const handleUpdateRubricScore = (idx: number, val: number) => {
    const updated = [...rubricScores];
    updated[idx].score = Math.min(updated[idx].maxScore, Math.max(0, val));
    setRubricScores(updated);

    // Auto sum marks
    const sum = updated.reduce((acc, curr) => acc + curr.score, 0);
    setMarks(sum);

    // Auto suggest grade
    if (sum >= 90) setLetterGrade('A+');
    else if (sum >= 80) setLetterGrade('A');
    else if (sum >= 75) setLetterGrade('B+');
    else if (sum >= 70) setLetterGrade('B');
    else if (sum >= 60) setLetterGrade('C');
    else setLetterGrade('D');
  };

  const handleSaveGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSub) return;

    gradeAssignmentSubmission(activeSub.id, marks, letterGrade, feedback, rubricScores);
    addToast(
      'success',
      'Grade Submitted',
      `Evaluation saved for ${activeSub.studentName}. Grade: ${letterGrade} (${marks}/${activeSub.totalMarks})`
    );
    setActiveSub(null);
  };

  const filtered = submissions.filter((sub) => {
    if (filterAssignmentId !== 'all' && sub.assignmentId !== filterAssignmentId) return false;
    if (filterStatus !== 'all' && sub.status !== filterStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return sub.studentName.toLowerCase().includes(q) || sub.fileName.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Grading & Submission Evaluation
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Review coursework submissions, execute rubric assessments, and record transcripts
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search student name or filename..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterAssignmentId}
            onChange={(e) => setFilterAssignmentId(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden max-w-xs"
          >
            <option value="all">All Assignments</option>
            {assignments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="all">All Status</option>
            <option value="submitted">Pending Evaluation</option>
            <option value="graded">Graded</option>
          </select>
        </div>
      </div>

      {/* Submissions Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase font-bold border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-5">Student</th>
                <th className="py-3.5 px-4">Assignment</th>
                <th className="py-3.5 px-4">File Submission</th>
                <th className="py-3.5 px-4">Submission Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Score</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filtered.map((sub) => {
                const asg = assignments.find((a) => a.id === sub.assignmentId);
                const isGraded = sub.status === 'graded';

                return (
                  <tr key={sub.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {sub.studentName}
                      </div>
                      <div className="text-[11px] text-slate-400">ID: STU-{sub.studentId.slice(0, 6)}</div>
                    </td>
                    <td className="py-4 px-4 text-slate-700 dark:text-slate-300 font-medium">
                      {asg?.title || 'Assignment'}
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <FileCode className="w-3.5 h-3.5 text-blue-500" />
                        <span>{sub.fileName}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-slate-500">
                      {new Date(sub.submissionDate).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4">
                      {isGraded ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          Graded
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {isGraded ? `${sub.marksObtained}/${sub.totalMarks} (${sub.grade})` : '—'}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={() => openEvaluation(sub)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold transition-colors cursor-pointer"
                      >
                        {isGraded ? 'Edit Grade' : 'Evaluate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Evaluation & Rubric Grading Modal */}
      {activeSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Grade Submission: {activeSub.studentName}
                </h3>
                <p className="text-xs text-slate-500 font-mono">{activeSub.fileName}</p>
              </div>
              <button
                onClick={() => setActiveSub(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveGrade} className="space-y-4 mt-4 text-xs">
              {/* Student comments */}
              {activeSub.comments && (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-slate-700 dark:text-slate-200">Student Notes:</span>{' '}
                  {activeSub.comments}
                </div>
              )}

              {/* Rubric Criteria Scoring */}
              <div className="space-y-2">
                <label className="block font-bold uppercase tracking-wider text-slate-500">
                  Evaluation Rubric Scoring
                </label>
                {rubricScores.map((rubric, idx) => (
                  <div
                    key={idx}
                    className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl flex items-center justify-between gap-3 border border-slate-100 dark:border-slate-800"
                  >
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      {rubric.criterion}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min={0}
                        max={rubric.maxScore}
                        value={rubric.score}
                        onChange={(e) => handleUpdateRubricScore(idx, Number(e.target.value))}
                        className="w-16 px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg font-bold text-center"
                      />
                      <span className="text-slate-400 font-bold">/ {rubric.maxScore}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Score & Letter Grade */}
              <div className="grid grid-cols-2 gap-3 p-4 bg-blue-50/50 dark:bg-blue-950/20 rounded-2xl border border-blue-100 dark:border-blue-900/40">
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Total Marks Awarded
                  </label>
                  <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
                    {marks} / {activeSub.totalMarks}
                  </div>
                </div>

                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Letter Grade
                  </label>
                  <select
                    value={letterGrade}
                    onChange={(e) => setLetterGrade(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-black text-slate-900 dark:text-white"
                  >
                    <option value="A+">A+ (Exceptional)</option>
                    <option value="A">A (Excellent)</option>
                    <option value="B+">B+ (Very Good)</option>
                    <option value="B">B (Good)</option>
                    <option value="C">C (Satisfactory)</option>
                    <option value="D">D (Pass)</option>
                    <option value="F">F (Fail)</option>
                  </select>
                </div>
              </div>

              {/* Feedback */}
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Instructor Feedback & Recommendations
                </label>
                <textarea
                  rows={3}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Provide constructive guidance on code optimization, edge cases handled, and documentation standards..."
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveSub(null)}
                  className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs shadow-blue-600/20 cursor-pointer"
                >
                  Save Evaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
