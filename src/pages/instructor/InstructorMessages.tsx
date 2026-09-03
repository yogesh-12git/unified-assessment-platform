import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  Megaphone,
  Send,
  Bell,
  AlertTriangle,
  Users,
  CheckCircle2,
  Clock,
  Sparkles,
  FileText,
  Trash2,
  Eye,
  Info,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const MESSAGE_TEMPLATES = [
  {
    title: 'Urgent: Assignment Deadline Extended',
    message:
      'Due to campus server maintenance, the submission deadline for the current coursework assignment has been extended by 48 hours. Please verify your updated timetable and ensure all files are submitted properly.',
    urgency: 'urgent',
    target: 'All Students',
  },
  {
    title: 'Important: Proctoring & Assessment Guidelines',
    message:
      'Please be reminded that all upcoming assessments require webcam verification and full-screen proctoring mode. Ensure your environment is quiet and free of prohibited devices before launching the exam.',
    urgency: 'high',
    target: 'All Students',
  },
  {
    title: 'Notice: Special Doubt Clearance & Review Session',
    message:
      'An optional doubt resolution and coursework review session will be held this Thursday at 4:00 PM via the virtual seminar room. All enrolled students are welcome to attend with questions.',
    urgency: 'normal',
    target: 'Computer Science',
  },
];

export const InstructorMessages: React.FC = () => {
  const { currentUser } = useAuth();
  const { notifications, sendNotification, deleteNotification, addToast } = useData();

  // Form State
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [urgency, setUrgency] = useState<'urgent' | 'high' | 'normal'>('urgent');
  const [targetAudience, setTargetAudience] = useState<'all' | 'dept'>('all');
  const [selectedDept, setSelectedDept] = useState(currentUser?.department || 'Computer Science');
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  // Filter sent messages by this instructor
  const sentMessages = notifications.filter(
    (n) => n.senderName === currentUser?.name || n.type === 'announcement'
  );

  const applyTemplate = (tmpl: typeof MESSAGE_TEMPLATES[0]) => {
    setTitle(tmpl.title);
    setMessage(tmpl.message);
    setUrgency(tmpl.urgency as 'urgent' | 'high' | 'normal');
    addToast('info', 'Template Applied', 'Form loaded with pre-configured announcement text.');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      addToast('error', 'Validation Error', 'Please provide both a subject title and message content.');
      return;
    }

    const urgencyPrefix = urgency === 'urgent' ? '🚨 [URGENT]' : urgency === 'high' ? '⚠️ [IMPORTANT]' : '📢 [NOTICE]';
    const finalTitle = `${urgencyPrefix} ${title.trim()}`;
    const targetDeptText = targetAudience === 'dept' ? ` (${selectedDept} Dept)` : ' (Campus-wide)';

    sendNotification({
      title: finalTitle,
      message: `${message.trim()} — Sent to: Students${targetDeptText}`,
      senderName: currentUser?.name || 'Faculty Member',
      senderRole: `Instructor • ${currentUser?.department || 'Academic Faculty'}`,
      targetRole: 'students',
      type: 'announcement',
    });

    addToast(
      'success',
      'Message Dispatched to Students',
      'This important message has been delivered directly to all students’ notifications inbox.'
    );

    // Reset Form
    setTitle('');
    setMessage('');
    setUrgency('urgent');
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
              Direct Student Broadcast
            </span>
            <span className="text-xs text-slate-400">Syncs immediately to student notifications</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Important Messages to Students
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Broadcast urgent notices, deadline updates, and critical guidelines directly to students’ notification centers
          </p>
        </div>

        <Link
          to="/instructor-assignments"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-bold transition-all shrink-0"
        >
          <FileText className="w-4 h-4 text-blue-500" />
          Give Assignments
        </Link>
      </div>

      {/* Main Grid: Broadcast Form & Templates */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Broadcast Form (2 Cols) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-xs">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Compose Important Announcement
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Delivered in real-time to student notification feeds and mobile banners
              </p>
            </div>
          </div>

          <form onSubmit={handleSendMessage} className="space-y-5 text-xs">
            {/* Priority / Urgency Selector */}
            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                Urgency Level
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setUrgency('urgent')}
                  className={`py-2.5 px-3 rounded-xl border font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    urgency === 'urgent'
                      ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-700 dark:text-rose-400 ring-2 ring-rose-500/20'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                  Urgent Alert
                </button>

                <button
                  type="button"
                  onClick={() => setUrgency('high')}
                  className={`py-2.5 px-3 rounded-xl border font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    urgency === 'high'
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-700 dark:text-amber-400 ring-2 ring-amber-500/20'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Bell className="w-3.5 h-3.5 text-amber-500" />
                  Important
                </button>

                <button
                  type="button"
                  onClick={() => setUrgency('normal')}
                  className={`py-2.5 px-3 rounded-xl border font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    urgency === 'normal'
                      ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-500 text-blue-700 dark:text-blue-400 ring-2 ring-blue-500/20'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Info className="w-3.5 h-3.5 text-blue-500" />
                  General Notice
                </button>
              </div>
            </div>

            {/* Target Audience */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                  Target Student Audience
                </label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value as 'all' | 'dept')}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                >
                  <option value="all">All Enrolled Students (Campus-wide)</option>
                  <option value="dept">Specific Department Students</option>
                </select>
              </div>

              {targetAudience === 'dept' && (
                <div>
                  <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    Department
                  </label>
                  <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Business Administration">Business Administration</option>
                    <option value="Data Science">Data Science</option>
                  </select>
                </div>
              )}
            </div>

            {/* Subject / Title */}
            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                Message Title / Subject
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Critical Update: Midterm Submission Extension"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>

            {/* Message Body */}
            <div>
              <label className="block font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                Message Content (Delivered to Notification Feed)
              </label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Provide comprehensive details, instructions, action items, or changes in scheduling..."
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 resize-none leading-relaxed"
              ></textarea>
            </div>

            {/* Dispatch Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Sender identity: <strong>{currentUser?.name}</strong></span>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-xs transition-all cursor-pointer text-xs"
              >
                <Send className="w-4 h-4" />
                Dispatch Message to Student Notifications
              </button>
            </div>
          </form>
        </div>

        {/* Sidebar: Quick Templates & Info (1 Col) */}
        <div className="space-y-6">
          {/* Quick Notice Templates */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Quick Notice Templates
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Click any template to auto-populate the broadcast message form:
            </p>

            <div className="space-y-2.5">
              {MESSAGE_TEMPLATES.map((tmpl, idx) => (
                <div
                  key={idx}
                  onClick={() => applyTemplate(tmpl)}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      {tmpl.urgency}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium group-hover:text-amber-500">
                      Use Template →
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    {tmpl.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                    {tmpl.message}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Assurance Note */}
          <div className="bg-amber-50/50 dark:bg-amber-950/20 rounded-3xl border border-amber-200/80 dark:border-amber-900/40 p-5">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-xs mb-1.5">
              <Bell className="w-4 h-4" />
              Student Notification Guarantee
            </div>
            <p className="text-xs text-amber-700/90 dark:text-amber-400/90 leading-relaxed">
              When dispatched, your announcement is permanently stored in the centralized notification registry. All active students receive unread notification indicators and high-priority badge highlights upon viewing their notifications.
            </p>
          </div>
        </div>
      </div>

      {/* Dispatched Messages History */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Previously Dispatched Broadcasts
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Log of messages currently broadcasted in the student notification feed
            </p>
          </div>
          <span className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-xs font-bold">
            {sentMessages.length} Messages
          </span>
        </div>

        {sentMessages.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sentMessages.map((notif) => (
              <div
                key={notif.id}
                className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 group"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
                    <Megaphone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {notif.title}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400">
                        {notif.targetRole}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-2">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(notif.timestamp).toLocaleString()}
                      </span>
                      <span>By: {notif.senderName}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => {
                      deleteNotification(notif.id);
                      addToast('info', 'Message Revoked', 'Notification removed from student inboxes.');
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Revoke Notification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-xs text-slate-400">
            No broadcast messages sent yet. Use the form above to dispatch an important announcement to students.
          </div>
        )}
      </div>
    </div>
  );
};
