import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import {
  Calendar as CalendarIcon,
  Clock,
  ChevronLeft,
  ChevronRight,
  Filter,
  CheckSquare,
  FileText,
  Award,
  AlertCircle,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { CalendarEvent } from '../../types';

export const CalendarPage: React.FC = () => {
  const { calendarEvents, assessments, assignments } = useData();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // Initialize with real current date
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [filterType, setFilterType] = useState<'all' | 'exam' | 'assignment' | 'grade_release'>('all');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(calendarEvents[0] || null);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const totalDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const jumpToToday = () => {
    setCurrentDate(new Date());
  };

  const filteredEvents = calendarEvents.filter((ev) => {
    if (filterType !== 'all' && ev.type !== filterType) return false;
    return true;
  });

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return filteredEvents.filter((ev) => ev.date.startsWith(dateStr));
  };

  const getEventBadge = (type: string) => {
    switch (type) {
      case 'exam':
        return 'bg-blue-600 text-white';
      case 'assignment':
        return 'bg-rose-500 text-white';
      case 'grade_release':
        return 'bg-emerald-600 text-white';
      default:
        return 'bg-amber-500 text-white';
    }
  };

  const formattedToday = today.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header with Back Button and Present Date Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            id="calendar-header-back-btn"
            onClick={() => navigate(-1)}
            className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 mt-0.5"
            title="Go Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Academic & Examination Calendar
              </h1>
              {/* Prominent Present Date Badge */}
              <div
                id="present-date-badge"
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 rounded-full border border-emerald-200 dark:border-emerald-800/80 text-xs font-bold shadow-2xs"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                <span>Today: {formattedToday}</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Master timetable for proctored exams, assignment submission cutoffs, and grade releases
            </p>
          </div>
        </div>

        {/* Legend Pills */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              filterType === 'all'
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            All Events
          </button>
          <button
            onClick={() => setFilterType('exam')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              filterType === 'exam'
                ? 'bg-blue-600 text-white'
                : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-blue-600"></span> Exams
          </button>
          <button
            onClick={() => setFilterType('assignment')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              filterType === 'assignment'
                ? 'bg-rose-600 text-white'
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500"></span> Deadlines
          </button>
          <button
            onClick={() => setFilterType('grade_release')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              filterType === 'grade_release'
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Grade Releases
          </button>
        </div>
      </div>

      {/* Main Grid: Calendar Grid (Left 2 cols) & Event Detail Sidebar (Right 1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
          {/* Month Navigator */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {monthNames[month]} {year}
              </h2>
              {/* Quick Jump to Today */}
              <button
                id="jump-to-today-btn"
                onClick={jumpToToday}
                className="px-2.5 py-1 text-xs font-bold bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-lg transition-all cursor-pointer shadow-2xs"
                title="Jump to today's date"
              >
                Jump to Today
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={prevMonth}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-[11px] text-slate-400 uppercase tracking-wider mb-2">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          {/* Calendar Cells */}
          <div className="grid grid-cols-7 gap-1.5">
            {/* Empty padding days for previous month */}
            {Array.from({ length: startDay }).map((_, idx) => (
              <div
                key={`empty-${idx}`}
                className="h-20 sm:h-24 p-1.5 rounded-2xl bg-slate-50/40 dark:bg-slate-800/20 border border-transparent"
              ></div>
            ))}

            {/* Current month days */}
            {Array.from({ length: totalDays }).map((_, idx) => {
              const day = idx + 1;
              const dayEvents = getEventsForDay(day);
              // Dynamic check for real present date
              const isToday =
                today.getFullYear() === year &&
                today.getMonth() === month &&
                today.getDate() === day;

              return (
                <div
                  key={`day-${day}`}
                  className={`h-20 sm:h-24 p-1.5 rounded-2xl border transition-all flex flex-col justify-between ${
                    isToday
                      ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/40 ring-2 ring-blue-500/50 shadow-xs'
                      : 'border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-bold transition-transform ${
                        isToday
                          ? 'bg-blue-600 text-white shadow-xs scale-105'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {day}
                    </span>
                    {isToday && (
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-blue-600 text-white tracking-wider">
                        Today
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 overflow-hidden">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <button
                        key={ev.id}
                        onClick={() => setSelectedEvent(ev)}
                        className={`w-full text-left truncate px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-opacity hover:opacity-90 ${getEventBadge(
                          ev.type
                        )}`}
                      >
                        {ev.title}
                      </button>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-[9px] text-slate-400 font-semibold px-1">
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Event Details & Upcoming Agenda */}
        <div className="space-y-6">
          {selectedEvent ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getEventBadge(
                    selectedEvent.type
                  )}`}
                >
                  {selectedEvent.type.replace('_', ' ')}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {new Date(selectedEvent.date).toLocaleDateString()}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-2">
                {selectedEvent.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                {selectedEvent.description}
              </p>

              <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span>Time: {selectedEvent.time || '10:00 AM – 12:00 PM'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <CheckSquare className="w-4 h-4 text-slate-400" />
                  <span>Format: Online Proctoring Active</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-xs text-slate-400">
              Select any event on the calendar to inspect schedule details.
            </div>
          )}

          {/* Agenda Feed */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
              Upcoming Milestones
            </h3>
            <div className="space-y-3">
              {filteredEvents.slice(0, 4).map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => setSelectedEvent(ev)}
                  className="p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-start gap-3 cursor-pointer hover:border-slate-300 transition-all"
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      ev.type === 'exam'
                        ? 'bg-blue-600'
                        : ev.type === 'assignment'
                        ? 'bg-rose-500'
                        : 'bg-emerald-500'
                    }`}
                  ></div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {ev.title}
                    </h4>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(ev.date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

