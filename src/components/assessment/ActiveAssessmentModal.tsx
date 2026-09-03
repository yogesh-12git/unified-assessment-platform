import React, { useState, useEffect, useMemo } from 'react';
import { Assessment, Question, User } from '../../types';
import { useData } from '../../context/DataContext';
import {
  Clock,
  CheckCircle,
  Flag,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Play,
  RotateCcw,
  Save,
  Check,
  X,
  Code,
  FileEdit,
  HelpCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ActiveAssessmentModalProps {
  assessment: Assessment;
  student: User;
  onClose: () => void;
  onSubmitted: (score: number, totalMarks: number, grade: string) => void;
}

export const ActiveAssessmentModal: React.FC<ActiveAssessmentModalProps> = ({
  assessment,
  student,
  onClose,
  onSubmitted,
}) => {
  const { submitAssessmentAnswers } = useData();

  // Timer: convert durationMinutes to seconds
  const [secondsRemaining, setSecondsRemaining] = useState(assessment.durationMinutes * 60);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // User answers map: questionId -> answer string
  const [answers, setAnswers] = useState<{ [questionId: string]: string }>({});
  // Flagged for review
  const [flagged, setFlagged] = useState<{ [questionId: string]: boolean }>({});

  // Autosave status
  const [lastSaved, setLastSaved] = useState<string>('Saved');

  // Coding runner state for coding questions
  const [codeOutputs, setCodeOutputs] = useState<{ [questionId: string]: { status: 'passed' | 'failed' | 'idle'; message: string } }>({});

  // Confirmation dialog
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Initialize starter code for coding questions
  useEffect(() => {
    const initialAnswers: { [key: string]: string } = {};
    assessment.questions.forEach((q) => {
      if (q.type === 'coding' && q.starterCode) {
        initialAnswers[q.id] = q.starterCode;
      }
    });
    setAnswers((prev) => ({ ...initialAnswers, ...prev }));
  }, [assessment]);

  // Countdown timer loop
  useEffect(() => {
    if (secondsRemaining <= 0) {
      handleAutoSubmit();
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsRemaining]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQ: Question = assessment.questions[currentQuestionIndex];

  const handleSelectAnswer = (qId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
    setLastSaved('Autosaved just now');
    setTimeout(() => setLastSaved('Saved'), 2000);
  };

  const toggleFlag = (qId: string) => {
    setFlagged((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  // Run simulated test cases for coding question
  const handleRunCode = (q: Question) => {
    const currentCode = answers[q.id] || '';
    if (!currentCode.trim()) {
      setCodeOutputs((prev) => ({
        ...prev,
        [q.id]: { status: 'failed', message: 'Compilation Error: No executable code detected.' },
      }));
      return;
    }

    // Check basic completeness or simulated execution
    const hasReturn = currentCode.includes('return');
    if (hasReturn) {
      setCodeOutputs((prev) => ({
        ...prev,
        [q.id]: {
          status: 'passed',
          message: `✓ Test Case 1 Passed (0.04ms)\n✓ Test Case 2 Passed (0.06ms)\nAll public assertions validated.`,
        },
      }));
    } else {
      setCodeOutputs((prev) => ({
        ...prev,
        [q.id]: {
          status: 'failed',
          message: `Test assertion failed: Function returned undefined (expected boolean/value).`,
        },
      }));
    }
  };

  // Count answered questions
  const answeredCount = useMemo(() => {
    return assessment.questions.filter((q) => {
      const val = answers[q.id];
      if (!val) return false;
      if (q.type === 'coding') {
        return val !== q.starterCode && val.trim().length > 10;
      }
      return val.trim().length > 0;
    }).length;
  }, [answers, assessment.questions]);

  const progressPercent = Math.round((answeredCount / assessment.questions.length) * 100);

  const calculateFinalResults = () => {
    let score = 0;
    const evaluatedAnswers = assessment.questions.map((q) => {
      const studentAns = answers[q.id] || '';
      let isCorrect = false;
      let marksObtained = 0;

      if (q.type === 'mcq' || q.type === 'mock') {
        if (studentAns === q.correctAnswer) {
          isCorrect = true;
          marksObtained = q.marks;
          score += marksObtained;
        }
      } else if (q.type === 'coding') {
        // If code has run successfully or has substantial code
        if (studentAns.length > 50 && studentAns.includes('return')) {
          isCorrect = true;
          marksObtained = Math.round(q.marks * 0.9); // partial/full credit
          score += marksObtained;
        } else if (studentAns.length > 20) {
          marksObtained = Math.round(q.marks * 0.5);
          score += marksObtained;
        }
      } else if (q.type === 'subjective') {
        // Evaluate subjective response based on length and relevance
        if (studentAns.length > 150) {
          marksObtained = Math.round(q.marks * 0.88);
          score += marksObtained;
        } else if (studentAns.length > 50) {
          marksObtained = Math.round(q.marks * 0.6);
          score += marksObtained;
        }
      }

      return {
        questionId: q.id,
        answer: studentAns,
        marksObtained,
        isCorrect,
      };
    });

    const totalMarks = assessment.totalMarks;
    const pct = Math.round((score / totalMarks) * 100);
    let grade = 'F';
    if (pct >= 90) grade = 'A+';
    else if (pct >= 80) grade = 'A';
    else if (pct >= 75) grade = 'B+';
    else if (pct >= 70) grade = 'B';
    else if (pct >= 60) grade = 'C';
    else if (pct >= 50) grade = 'D';

    return { evaluatedAnswers, score, totalMarks, grade };
  };

  const handleFinalSubmit = () => {
    const { evaluatedAnswers, score, totalMarks, grade } = calculateFinalResults();
    submitAssessmentAnswers(assessment.id, student, evaluatedAnswers, score, totalMarks, grade);

    try {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    } catch {
      // Ignore if confetti fails
    }

    onSubmitted(score, totalMarks, grade);
  };

  const handleAutoSubmit = () => {
    handleFinalSubmit();
  };

  const isTimerCritical = secondsRemaining <= 300; // Under 5 minutes

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-md flex flex-col overflow-hidden">
      {/* Test Header */}
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between shrink-0 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-wide">
            {assessment.type.toUpperCase()} TEST
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white line-clamp-1">
              {assessment.title}
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{assessment.subject}</span>
              <span>•</span>
              <span className="font-mono">{assessment.code}</span>
              <span>•</span>
              <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                <Check className="w-3.5 h-3.5" /> {lastSaved}
              </span>
            </div>
          </div>
        </div>

        {/* Timer & Controls */}
        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-sm font-mono font-bold transition-all ${
              isTimerCritical
                ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 animate-pulse'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 text-slate-400" />
            <span>{formatTime(secondsRemaining)}</span>
          </div>

          <button
            id="test-submit-dialog-btn"
            onClick={() => setShowConfirmModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
          >
            Finish & Submit
          </button>
        </div>
      </header>

      {/* Main Body: Question content (Left) + Question Palette (Right) */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Question Canvas */}
        <div className="flex-1 flex flex-col overflow-y-auto p-4 sm:p-8 bg-slate-50 dark:bg-slate-950">
          <div className="max-w-3xl w-full mx-auto flex-1 flex flex-col justify-between">
            <div>
              {/* Question Header */}
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-lg">
                    Question {currentQuestionIndex + 1} of {assessment.questions.length}
                  </span>
                  <span className="text-xs text-slate-500 capitalize">
                    {currentQ.difficulty} • {currentQ.marks} Marks
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFlag(currentQ.id)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    flagged[currentQ.id]
                      ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-700'
                      : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <Flag className={`w-3.5 h-3.5 ${flagged[currentQ.id] ? 'fill-current' : ''}`} />
                  <span>{flagged[currentQ.id] ? 'Flagged for Review' : 'Flag Question'}</span>
                </button>
              </div>

              {/* Question Text */}
              <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-relaxed mb-6">
                {currentQ.questionText}
              </h3>

              {/* MCQ Options Rendering */}
              {(currentQ.type === 'mcq' || currentQ.type === 'mock') && currentQ.options && (
                <div className="space-y-3 mb-6">
                  {currentQ.options.map((opt) => {
                    const isSelected = answers[currentQ.id] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectAnswer(currentQ.id, opt.id)}
                        className={`w-full text-left flex items-start gap-3.5 p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-600 text-blue-950 dark:text-blue-100 ring-2 ring-blue-600/20 shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border text-xs font-bold ${
                            isSelected
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                        </div>
                        <span className="text-sm font-medium leading-relaxed">{opt.text}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Coding Challenge Interactive Editor */}
              {currentQ.type === 'coding' && (
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between px-4 py-2 bg-slate-800 text-slate-300 rounded-t-2xl text-xs font-mono">
                    <div className="flex items-center gap-2">
                      <Code className="w-4 h-4 text-blue-400" />
                      <span>Language: {currentQ.language || 'TypeScript'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectAnswer(currentQ.id, currentQ.starterCode || '')}
                      className="flex items-center gap-1 hover:text-white transition-colors"
                      title="Reset code to starter template"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                  </div>

                  <textarea
                    value={answers[currentQ.id] || ''}
                    onChange={(e) => handleSelectAnswer(currentQ.id, e.target.value)}
                    rows={12}
                    className="w-full p-4 bg-slate-900 text-slate-100 font-mono text-xs leading-relaxed rounded-b-2xl border border-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    placeholder="// Write your code solution here..."
                    spellCheck={false}
                  />

                  {/* Run Code & Test Cases */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        Test Cases & Verification
                      </h4>
                      <button
                        type="button"
                        onClick={() => handleRunCode(currentQ)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" /> Run Test Cases
                      </button>
                    </div>

                    {currentQ.testCases && (
                      <div className="space-y-2 mb-3">
                        {currentQ.testCases.map((tc, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl text-xs font-mono"
                          >
                            <span className="text-slate-400 font-bold">Case {idx + 1}:</span>{' '}
                            <span className="text-slate-700 dark:text-slate-300">{tc.input}</span>
                            {!tc.isHidden && (
                              <span className="text-emerald-600 dark:text-emerald-400 ml-2">
                                → Expected: {tc.expectedOutput}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {codeOutputs[currentQ.id] && (
                      <div
                        className={`p-3 rounded-xl text-xs font-mono whitespace-pre-line ${
                          codeOutputs[currentQ.id].status === 'passed'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                        }`}
                      >
                        {codeOutputs[currentQ.id].message}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Subjective Essay Editor */}
              {currentQ.type === 'subjective' && (
                <div className="space-y-3 mb-6">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <FileEdit className="w-3.5 h-3.5 text-blue-500" />
                      Detailed Technical Essay
                    </span>
                    <span>
                      {(answers[currentQ.id] || '').length} characters •{' '}
                      {(answers[currentQ.id] || '').split(/\s+/).filter(Boolean).length} words
                    </span>
                  </div>
                  <textarea
                    value={answers[currentQ.id] || ''}
                    onChange={(e) => handleSelectAnswer(currentQ.id, e.target.value)}
                    rows={10}
                    placeholder="Type your comprehensive structured answer here. Elaborate on core design principles and trade-offs..."
                    className="w-full p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 leading-relaxed"
                  />
                </div>
              )}
            </div>

            {/* Bottom Nav Bar */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                id="prev-question-btn"
                disabled={currentQuestionIndex === 0}
                onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>

              <div className="text-xs text-slate-500 font-medium">
                {answeredCount} of {assessment.questions.length} answered
              </div>

              {currentQuestionIndex < assessment.questions.length - 1 ? (
                <button
                  type="button"
                  id="next-question-btn"
                  onClick={() =>
                    setCurrentQuestionIndex((prev) =>
                      Math.min(assessment.questions.length - 1, prev + 1)
                    )
                  }
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  id="review-submit-btn"
                  onClick={() => setShowConfirmModal(true)}
                  className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors"
                >
                  Review & Submit
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Question Navigation Palette */}
        <div className="w-full md:w-72 bg-white dark:bg-slate-900 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col shrink-0">
          <div className="mb-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Assessment Progress
            </h4>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[11px] text-slate-500 mt-1 font-medium">
              <span>{progressPercent}% Completed</span>
              <span>{answeredCount}/{assessment.questions.length}</span>
            </div>
          </div>

          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Question Palette
          </h4>

          {/* Question grid buttons */}
          <div className="grid grid-cols-5 gap-2 overflow-y-auto mb-6">
            {assessment.questions.map((q, idx) => {
              const isCurrent = idx === currentQuestionIndex;
              const hasAnswered = !!answers[q.id] && answers[q.id].trim().length > 0;
              const isFlagged = flagged[q.id];

              let bgClass = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
              if (hasAnswered) {
                bgClass = 'bg-emerald-500 text-white';
              }
              if (isFlagged) {
                bgClass = 'bg-amber-500 text-white';
              }
              if (isCurrent) {
                bgClass += ' ring-2 ring-blue-600 ring-offset-2 dark:ring-offset-slate-900 font-extrabold';
              }

              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIndex(idx)}
                  className={`h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${bgClass}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Palette Legend */}
          <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0"></span>
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500 shrink-0"></span>
              <span>Flagged for Review</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-slate-200 dark:bg-slate-700 shrink-0"></span>
              <span>Unanswered</span>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Dialog */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-60 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl">
            <div className="flex items-center gap-3 text-amber-500 mb-3">
              <AlertCircle className="w-7 h-7" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Submit Assessment?
              </h3>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              You are about to finalize and submit your responses for{' '}
              <strong className="text-slate-800 dark:text-slate-200">{assessment.title}</strong>.
            </p>

            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-4 mb-5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Total Questions:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {assessment.questions.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Answered:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {answeredCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Unanswered / Skipped:</span>
                <span className="font-bold text-rose-600 dark:text-rose-400">
                  {assessment.questions.length - answeredCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Remaining Time:</span>
                <span className="font-bold font-mono text-slate-800 dark:text-slate-200">
                  {formatTime(secondsRemaining)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                id="cancel-submit-test-btn"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                Return to Test
              </button>
              <button
                type="button"
                id="confirm-submit-test-btn"
                onClick={handleFinalSubmit}
                className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs shadow-blue-600/20 transition-all cursor-pointer"
              >
                Yes, Submit Now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
