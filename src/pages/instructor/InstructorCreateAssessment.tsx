import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  CheckSquare,
  Code,
  FileEdit,
  Sparkles,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Clock,
  Award,
  AlertCircle,
  HelpCircle,
  X,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { Assessment, Question, AssessmentType } from '../../types';

export const InstructorCreateAssessment: React.FC = () => {
  const { currentUser } = useAuth();
  const { createAssessment, addToast } = useData();
  const navigate = useNavigate();

  // Basic Assessment info
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [code, setCode] = useState('CS-301');
  const [type, setType] = useState<AssessmentType>('mcq');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [passingMarks, setPassingMarks] = useState(40);
  const [instructions, setInstructions] = useState(
    '1. Ensure uninterrupted internet connectivity.\n2. Autosave is active throughout the test.\n3. Switching tabs will trigger an proctor warning.'
  );

  // Question bank builder state
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: 'q-builder-1',
      type: 'mcq',
      questionText: 'What is the worst-case time complexity of QuickSort?',
      marks: 10,
      difficulty: 'medium',
      options: [
        { id: 'opt-1', text: 'O(n log n)' },
        { id: 'opt-2', text: 'O(n²)' },
        { id: 'opt-3', text: 'O(log n)' },
        { id: 'opt-4', text: 'O(n)' },
      ],
      correctAnswer: 'opt-2',
    },
  ]);

  // Add Question
  const handleAddQuestion = (qType: AssessmentType) => {
    const newId = `q-${Date.now()}`;
    let newQ: Question;

    if (qType === 'coding') {
      newQ = {
        id: newId,
        type: 'coding',
        subject: subject || 'Computer Science',
        questionText: 'Write a function to detect cycle in a linked list.',
        marks: 20,
        difficulty: 'medium',
        language: 'typescript',
        starterCode: `function hasCycle(head: ListNode | null): boolean {\n  // Write your logic here\n  return false;\n}`,
        testCases: [
          { input: '[3, 2, 0, -4], pos = 1', expectedOutput: 'true', isHidden: false },
          { input: '[1, 2], pos = -1', expectedOutput: 'false', isHidden: false },
          { input: '[1], pos = -1', expectedOutput: 'false', isHidden: true },
        ],
      };
    } else if (qType === 'subjective') {
      newQ = {
        id: newId,
        type: 'subjective',
        subject: subject || 'Computer Science',
        questionText: 'Explain the difference between optimistic and pessimistic concurrency control in distributed databases.',
        marks: 20,
        difficulty: 'hard',
        explanation: 'Theoretical Definition (5 marks), Locking Mechanism Analysis (10 marks), Trade-offs (5 marks)',
      };
    } else {
      newQ = {
        id: newId,
        type: qType,
        subject: subject || 'Computer Science',
        questionText: 'Enter question description here...',
        marks: 10,
        difficulty: 'easy',
        options: [
          { id: 'opt-1', text: 'Option A' },
          { id: 'opt-2', text: 'Option B' },
          { id: 'opt-3', text: 'Option C' },
          { id: 'opt-4', text: 'Option D' },
        ],
        correctAnswer: 'opt-1',
      };
    }

    setQuestions([...questions, newQ]);
  };

  const handleRemoveQuestion = (idx: number) => {
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const handleUpdateQuestion = (idx: number, updated: Partial<Question>) => {
    setQuestions(
      questions.map((q, i) => (i === idx ? { ...q, ...updated } : q))
    );
  };

  const handleUpdateOption = (qIdx: number, optId: string, newText: string) => {
    const q = questions[qIdx];
    if (!q.options) return;
    const newOptions = q.options.map((opt) =>
      opt.id === optId ? { ...opt, text: newText } : opt
    );
    handleUpdateQuestion(qIdx, { options: newOptions });
  };

  // Recalculate total marks
  const calculatedTotalMarks = questions.reduce((acc, q) => acc + (q.marks || 0), 0);

  const handleSubmitAssessment = (isPublished: boolean) => {
    if (!title.trim()) {
      addToast('error', 'Validation Error', 'Assessment title is required.');
      return;
    }
    if (questions.length === 0) {
      addToast('error', 'Empty Questions', 'Please add at least one question.');
      return;
    }

    createAssessment({
      title,
      subject,
      code,
      department: currentUser?.department || 'Computer Science',
      type,
      durationMinutes,
      totalMarks: calculatedTotalMarks,
      passingMarks,
      instructorId: currentUser?.id || 'inst-1',
      instructorName: currentUser?.name || 'Professor',
      isPublished,
      status: isPublished ? 'active' : 'upcoming',
      scheduledStartTime: new Date().toISOString(),
      scheduledEndTime: new Date(Date.now() + 86400000 * 7).toISOString(),
      totalAttemptsAllowed: 1,
      instructions: instructions.split('\n').filter(Boolean),
      questions,
    });

    addToast(
      'success',
      isPublished ? 'Assessment Published' : 'Draft Saved',
      `Assessment "${title}" has been ${isPublished ? 'published for student cohorts' : 'saved to your drafts'}.`
    );

    navigate('/instructor-dashboard');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Online Assessment Authoring Studio
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Build proctored online examinations, coding challenges, and essay rubrics
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSubmitAssessment(false)}
            className="flex items-center gap-1.5 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>
          <button
            type="button"
            id="publish-assessment-btn"
            onClick={() => handleSubmitAssessment(true)}
            className="flex items-center gap-1.5 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs shadow-blue-600/20 transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> Publish Assessment
          </button>
        </div>
      </div>

      {/* Assessment Settings Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4 text-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider text-slate-500">
          General Assessment Parameters
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Assessment Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Midterm Examination: Algorithms & Optimization"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Assessment Format
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as AssessmentType)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-semibold"
            >
              <option value="mcq">MCQ Examination</option>
              <option value="coding">Coding Challenge</option>
              <option value="subjective">Subjective / Essay</option>
              <option value="mock">Practice Mock Test</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Course / Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Exam Code
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500 font-mono"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Duration (Minutes)
            </label>
            <input
              type="number"
              min={10}
              max={300}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Passing Marks
            </label>
            <input
              type="number"
              min={1}
              value={passingMarks}
              onChange={(e) => setPassingMarks(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Total Calculated Marks
            </label>
            <div className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold rounded-xl flex items-center justify-between">
              <span>Sum of {questions.length} question weights</span>
              <span className="text-blue-600 dark:text-blue-400 font-mono text-sm">
                {calculatedTotalMarks} Marks
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Questions List & Builder */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Questions ({questions.length})
          </h3>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Add Question:</span>
            <button
              type="button"
              onClick={() => handleAddQuestion('mcq')}
              className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3 h-3" /> MCQ
            </button>
            <button
              type="button"
              onClick={() => handleAddQuestion('coding')}
              className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-500 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Code className="w-3 h-3" /> Coding
            </button>
            <button
              type="button"
              onClick={() => handleAddQuestion('subjective')}
              className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <FileEdit className="w-3 h-3" /> Essay
            </button>
          </div>
        </div>

        {/* Render question cards */}
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                  {idx + 1}
                </span>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {q.type} Question
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-slate-400 font-bold">Marks:</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={q.marks}
                    onChange={(e) => handleUpdateQuestion(idx, { marks: Number(e.target.value) })}
                    className="w-16 px-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-center"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveQuestion(idx)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors rounded-lg"
                  title="Remove Question"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Question Text */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Question Statement
              </label>
              <textarea
                rows={2}
                value={q.questionText}
                onChange={(e) => handleUpdateQuestion(idx, { questionText: e.target.value })}
                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* MCQ Options Configuration */}
            {(q.type === 'mcq' || q.type === 'mock') && q.options && (
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                  Options (Select radio for correct answer)
                </label>
                <div className="space-y-2">
                  {q.options.map((opt) => (
                    <div key={opt.id} className="flex items-center gap-3">
                      <input
                        type="radio"
                        name={`correct-answer-${q.id}`}
                        checked={q.correctAnswer === opt.id}
                        onChange={() => handleUpdateQuestion(idx, { correctAnswer: opt.id })}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={opt.text}
                        onChange={(e) => handleUpdateOption(idx, opt.id, e.target.value)}
                        className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Coding Challenge Configuration */}
            {q.type === 'coding' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Starter Code Template
                  </label>
                  <textarea
                    rows={5}
                    value={q.starterCode || ''}
                    onChange={(e) => handleUpdateQuestion(idx, { starterCode: e.target.value })}
                    className="w-full p-3 bg-slate-900 text-slate-100 font-mono text-xs rounded-xl border border-slate-800 focus:outline-hidden"
                  />
                </div>
              </div>
            )}

            {/* Subjective Essay Configuration */}
            {q.type === 'subjective' && (
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-xs text-slate-500">
                Evaluation will be manually scored using rubric criteria during grading phase.
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
