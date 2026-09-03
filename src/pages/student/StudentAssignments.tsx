import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  FileText,
  UploadCloud,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileCode,
  Download,
  Search,
  Filter,
  X,
  MessageSquare,
  Award,
} from 'lucide-react';
import { Assignment, AssignmentSubmission } from '../../types';

export const StudentAssignments: React.FC = () => {
  const { currentUser } = useAuth();
  const { assignments, submissions, submitAssignment } = useData();

  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected assignment for upload submission modal
  const [activeUploadAsg, setActiveUploadAsg] = useState<Assignment | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [studentComments, setStudentComments] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  // Selected submission for viewing feedback/marks modal
  const [activeFeedbackSub, setActiveFeedbackSub] = useState<{ assignment: Assignment; submission: AssignmentSubmission } | null>(null);

  const mySubmissionsMap = new Map<string, AssignmentSubmission>();
  submissions
    .filter((s) => s.studentId === currentUser?.id)
    .forEach((s) => mySubmissionsMap.set(s.assignmentId, s));

  // Unique subjects for filter
  const subjects = Array.from(new Set(assignments.map((a) => a.subject)));

  const filteredAssignments = assignments.filter((asg) => {
    if (filterSubject !== 'all' && asg.subject !== filterSubject) return false;

    const sub = mySubmissionsMap.get(asg.id);
    const isSubmitted = !!sub;
    const isGraded = sub?.status === 'graded';

    if (filterStatus === 'pending' && isSubmitted) return false;
    if (filterStatus === 'submitted' && (!isSubmitted || isGraded)) return false;
    if (filterStatus === 'graded' && !isGraded) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        asg.title.toLowerCase().includes(q) ||
        asg.subject.toLowerCase().includes(q) ||
        asg.instructorName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setUploadedFileName(e.dataTransfer.files[0].name);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadedFileName(e.target.files[0].name);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUploadAsg || !currentUser) return;
    const fileName = uploadedFileName || `${currentUser.name.toLowerCase().replace(' ', '_')}_solution.zip`;
    submitAssignment(activeUploadAsg.id, currentUser, fileName, studentComments);
    setActiveUploadAsg(null);
    setUploadedFileName('');
    setStudentComments('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Assignments & Coursework
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Access requirements, upload submissions, and inspect faculty evaluations
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search assignments or professors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="all">All Subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="submitted">Submitted</option>
            <option value="graded">Graded</option>
          </select>
        </div>
      </div>

      {/* Assignments List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAssignments.map((asg) => {
          const sub = mySubmissionsMap.get(asg.id);
          const isSubmitted = !!sub;
          const isGraded = sub?.status === 'graded';
          const deadlineDate = new Date(asg.deadline);
          const isOverdue = deadlineDate < new Date() && !isSubmitted;

          return (
            <div
              key={asg.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {asg.subject}
                  </span>

                  {isGraded ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                      <Award className="w-3 h-3" /> Graded: {sub.marksObtained}/{asg.totalMarks} ({sub.grade})
                    </span>
                  ) : isSubmitted ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Submitted
                    </span>
                  ) : isOverdue ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Overdue
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Pending
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {asg.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                  {asg.description}
                </p>

                {asg.attachments && asg.attachments.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {asg.attachments.map((att, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-400 rounded-md border border-slate-200 dark:border-slate-700"
                      >
                        <FileCode className="w-3 h-3 text-blue-500" />
                        {att}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <div className="space-y-0.5">
                  <div className="text-slate-400 text-[11px]">Due Date</div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">
                    {deadlineDate.toLocaleDateString()} at 11:59 PM
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isGraded && sub && (
                    <button
                      onClick={() => setActiveFeedbackSub({ assignment: asg, submission: sub })}
                      className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 font-bold rounded-xl text-xs transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> View Feedback
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setActiveUploadAsg(asg);
                      if (sub) {
                        setUploadedFileName(sub.fileName);
                        setStudentComments(sub.comments || '');
                      }
                    }}
                    className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSubmitted
                        ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200'
                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs shadow-blue-600/20'
                    }`}
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{isSubmitted ? 'Re-upload' : 'Submit File'}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Upload Submission Modal */}
      {activeUploadAsg && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Upload Assignment Submission
                </h3>
                <p className="text-xs text-slate-500">{activeUploadAsg.title}</p>
              </div>
              <button
                onClick={() => setActiveUploadAsg(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4 mt-4">
              {/* Drag & drop file box */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleFileDrop}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors cursor-pointer ${
                  isDragOver
                    ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/40'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
              >
                <UploadCloud className="w-10 h-10 text-blue-600 mx-auto mb-2" />
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {uploadedFileName ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                      Selected: {uploadedFileName}
                    </span>
                  ) : (
                    'Drag and drop your assignment zip/pdf here'
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">or click to browse from device</p>
                <input
                  type="file"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="assignment-file-input"
                />
                <label
                  htmlFor="assignment-file-input"
                  className="mt-3 inline-block px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Choose File
                </label>
              </div>

              {/* Student notes/comments */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Notes for Faculty (Optional)
                </label>
                <textarea
                  value={studentComments}
                  onChange={(e) => setStudentComments(e.target.value)}
                  placeholder="Mention test configurations, external dependencies, or execution guidelines..."
                  rows={3}
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveUploadAsg(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs cursor-pointer"
                >
                  Submit for Evaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Marks & Feedback Review Modal */}
      {activeFeedbackSub && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Evaluation & Instructor Feedback
                </h3>
                <p className="text-xs text-slate-500">{activeFeedbackSub.assignment.title}</p>
              </div>
              <button
                onClick={() => setActiveFeedbackSub(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800/60">
                <div>
                  <div className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
                    Marks Awarded
                  </div>
                  <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400">
                    {activeFeedbackSub.submission.marksObtained} / {activeFeedbackSub.assignment.totalMarks}
                  </div>
                </div>
                <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                  {activeFeedbackSub.submission.grade}
                </div>
              </div>

              {activeFeedbackSub.submission.rubricScores && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Rubric Scoring Breakdown
                  </h4>
                  <div className="space-y-1.5">
                    {activeFeedbackSub.submission.rubricScores.map((r, i) => (
                      <div
                        key={i}
                        className="flex justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs"
                      >
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {r.criterion}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {r.score} / {r.maxScore}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Instructor Comments
                </h4>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic border border-slate-200 dark:border-slate-700">
                  "{activeFeedbackSub.submission.instructorFeedback || 'Good effort and clean code organization.'}"
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setActiveFeedbackSub(null)}
                  className="px-5 py-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 rounded-xl"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
