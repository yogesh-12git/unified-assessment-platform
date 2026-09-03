import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  CheckSquare,
  Clock,
  Award,
  Play,
  CheckCircle2,
  Code,
  FileEdit,
  Sparkles,
  HelpCircle,
  Filter,
  Search,
} from 'lucide-react';
import { Assessment, AssessmentType } from '../../types';
import { ActiveAssessmentModal } from '../../components/assessment/ActiveAssessmentModal';
import { useNavigate } from 'react-router-dom';

export const StudentAssessments: React.FC = () => {
  const { currentUser } = useAuth();
  const { assessments, testSubmissions } = useData();
  const navigate = useNavigate();

  const [selectedType, setSelectedType] = useState<AssessmentType | 'all'>('all');
  const [activeTest, setActiveTest] = useState<Assessment | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Track tests submitted by current student
  const mySubmissionsMap = new Map();
  testSubmissions
    .filter((s) => s.studentId === currentUser?.id)
    .forEach((s) => mySubmissionsMap.set(s.assessmentId, s));

  const filteredTests = assessments.filter((t) => {
    if (!t.isPublished) return false;
    if (selectedType !== 'all' && t.type !== selectedType) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getTypeIcon = (type: AssessmentType) => {
    switch (type) {
      case 'coding':
        return <Code className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      case 'subjective':
        return <FileEdit className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'mock':
        return <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      default:
        return <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Online Assessments & Examinations
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Access secure online proctored MCQs, algorithmic coding challenges, and subjective exams
          </p>
        </div>
      </div>

      {/* Type Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setSelectedType('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            selectedType === 'all'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          All Formats ({assessments.filter((a) => a.isPublished).length})
        </button>
        <button
          onClick={() => setSelectedType('mcq')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
            selectedType === 'mcq'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <CheckSquare className="w-3.5 h-3.5" /> MCQ Tests
        </button>
        <button
          onClick={() => setSelectedType('coding')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
            selectedType === 'coding'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Code className="w-3.5 h-3.5" /> Coding Challenges
        </button>
        <button
          onClick={() => setSelectedType('subjective')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
            selectedType === 'subjective'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileEdit className="w-3.5 h-3.5" /> Subjective Tests
        </button>
        <button
          onClick={() => setSelectedType('mock')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
            selectedType === 'mock'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Practice Mock Tests
        </button>
      </div>

      {/* Tests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTests.map((test) => {
          const submission = mySubmissionsMap.get(test.id);
          const isCompleted = !!submission;

          return (
            <div
              key={test.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold">
                    {getTypeIcon(test.type)}
                    <span className="capitalize">{test.type} Exam</span>
                  </div>

                  {isCompleted ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Score: {submission.score}/{test.totalMarks} ({submission.grade})
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                      Open
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {test.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {test.subject} • <span className="font-mono">{test.code}</span>
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{test.durationMinutes} Minutes</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-slate-400" />
                    <span>{test.totalMarks} Marks</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                    <span>{test.questions.length} Questions</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Pass: {test.passingMarks}</span>
                  </div>
                </div>

                {test.instructions && test.instructions.length > 0 && (
                  <ul className="mt-3 space-y-1 text-[11px] text-slate-500 dark:text-slate-400 list-disc list-inside">
                    {test.instructions.slice(0, 2).map((ins, i) => (
                      <li key={i} className="line-clamp-1">
                        {ins}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  By {test.instructorName}
                </span>

                {isCompleted ? (
                  <button
                    onClick={() => navigate('/student-results')}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                  >
                    View Scorecard
                  </button>
                ) : (
                  <button
                    id={`start-assessment-btn-${test.id}`}
                    onClick={() => setActiveTest(test)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs shadow-blue-600/20 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" /> Begin Exam
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Modal */}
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
