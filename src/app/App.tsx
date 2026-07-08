import { useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import {
  BookOpen, ClipboardList, BarChart2, Users, Bell, CheckCircle,
  TrendingUp, Award, FileText, Plus, Search, Settings, Calendar,
  MoreHorizontal, ArrowUp, ArrowDown, AlertTriangle, Activity,
  UserCheck, GraduationCap, Shield, Eye, EyeOff, ArrowRight,
  Zap, Star, ChevronRight, LogIn, UserPlus, Mail, Lock, User,
  BarChart as BarChartIcon, Globe, CheckSquare,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────

type Role = "student" | "instructor" | "admin";
type Page = "landing" | "login" | "signup" | "app";

// ── Nav config ────────────────────────────────────────────────────────────────

const NAV_CONFIG = {
  student: [
    { id: "overview", label: "Overview", icon: BarChart2 },
    { id: "assessments", label: "My Assessments", icon: ClipboardList },
    { id: "grades", label: "Grades", icon: Award },
    { id: "schedule", label: "Schedule", icon: Calendar },
  ],
  instructor: [
    { id: "overview", label: "Overview", icon: BarChart2 },
    { id: "assessments", label: "Assessments", icon: ClipboardList },
    { id: "gradebook", label: "Gradebook", icon: BookOpen },
    { id: "students", label: "Students", icon: Users },
  ],
  admin: [
    { id: "overview", label: "Overview", icon: BarChart2 },
    { id: "users", label: "Users", icon: Users },
    { id: "courses", label: "Courses", icon: BookOpen },
    { id: "reports", label: "Reports", icon: FileText },
  ],
};

const SECTION_TITLES: Record<string, Record<string, string>> = {
  student: { overview: "Student Overview", assessments: "My Assessments", grades: "Grades", schedule: "Schedule" },
  instructor: { overview: "Instructor Dashboard", assessments: "Assessments", gradebook: "Gradebook", students: "Students" },
  admin: { overview: "Platform Overview", users: "User Management", courses: "Courses", reports: "Reports" },
};

const ROLE_PROFILES = {
  student:    { name: "Alex Rivera",      email: "a.rivera@univ.edu",  avatar: "AR", sub: "Spring 2026 · 4 courses enrolled" },
  instructor: { name: "Dr. James Carter", email: "j.carter@univ.edu",  avatar: "JC", sub: "Spring 2026 · CS 401, CS 501" },
  admin:      { name: "Sarah Kim",        email: "s.kim@univ.edu",     avatar: "SK", sub: "System Administration · 2026" },
};

// ── Data ──────────────────────────────────────────────────────────────────────

const performanceTrend = [
  { month: "Feb", score: 72 }, { month: "Mar", score: 78 },
  { month: "Apr", score: 75 }, { month: "May", score: 82 },
  { month: "Jun", score: 88 }, { month: "Jul", score: 91 },
];
const classPerformance = [
  { course: "CS 401", avg: 82 }, { course: "MATH 301", avg: 74 },
  { course: "ENG 201", avg: 88 }, { course: "BIO 101", avg: 79 },
  { course: "CS 501", avg: 83 },
];
const platformGrowth = [
  { month: "Jan", students: 1240, assessments: 340 },
  { month: "Feb", students: 1380, assessments: 410 },
  { month: "Mar", students: 1520, assessments: 480 },
  { month: "Apr", students: 1650, assessments: 520 },
  { month: "May", students: 1780, assessments: 590 },
  { month: "Jun", students: 1920, assessments: 640 },
  { month: "Jul", students: 2080, assessments: 710 },
];
const userDistribution = [
  { name: "Students",    value: 2080, color: "#818CF8" },
  { name: "Instructors", value: 148,  color: "#34D399" },
  { name: "Admins",      value: 12,   color: "#FBBF24" },
];
const studentAssessments = [
  { id: 1, title: "Algorithms Midterm",     course: "CS 401",   due: "Jul 12, 2026", status: "upcoming",  type: "Exam",  duration: "90 min" },
  { id: 2, title: "Calculus Quiz 5",        course: "MATH 301", due: "Jul 14, 2026", status: "upcoming",  type: "Quiz",  duration: "30 min" },
  { id: 3, title: "Essay: Modern Lit",      course: "ENG 201",  due: "Jul 9, 2026",  status: "overdue",   type: "Essay", duration: "—" },
  { id: 4, title: "Data Structures Lab",    course: "CS 401",   due: "Jul 5, 2026",  status: "completed", type: "Lab",   duration: "60 min" },
  { id: 5, title: "Cell Biology Quiz",      course: "BIO 101",  due: "Jun 28, 2026", status: "completed", type: "Quiz",  duration: "20 min" },
];
const recentGrades = [
  { id: 1, title: "Data Structures Lab", course: "CS 401",   score: 94, grade: "A",  date: "Jul 5"  },
  { id: 2, title: "Cell Biology Quiz",   course: "BIO 101",  score: 88, grade: "B+", date: "Jun 28" },
  { id: 3, title: "MATH Midterm 2",      course: "MATH 301", score: 76, grade: "C+", date: "Jun 20" },
  { id: 4, title: "Technical Writing",   course: "ENG 201",  score: 91, grade: "A-", date: "Jun 15" },
  { id: 5, title: "Algorithms Quiz 4",   course: "CS 401",   score: 85, grade: "B",  date: "Jun 10" },
];
const instructorAssessmentsList = [
  { id: 1, title: "Algorithms Midterm",  course: "CS 401", students: 34, submissions: 28, avg: 81,   due: "Jul 12", status: "active"  },
  { id: 2, title: "Data Structures Lab", course: "CS 401", students: 34, submissions: 34, avg: 87,   due: "Jul 5",  status: "graded"  },
  { id: 3, title: "Final Project",       course: "CS 401", students: 34, submissions: 0,  avg: null, due: "Jul 28", status: "draft"   },
  { id: 4, title: "Recursion Quiz",      course: "CS 501", students: 22, submissions: 22, avg: 79,   due: "Jun 30", status: "graded"  },
  { id: 5, title: "System Design Exam",  course: "CS 501", students: 22, submissions: 18, avg: 83,   due: "Jul 15", status: "active"  },
];
const gradebookData = [
  { name: "Ava Thornton",  id: "S1042", a1: 94, a2: 88, avg: 91.0, grade: "A-", trend: "up"     },
  { name: "Marcus Lee",    id: "S1043", a1: 78, a2: 82, avg: 80.0, grade: "B",  trend: "up"     },
  { name: "Priya Menon",   id: "S1044", a1: 96, a2: 94, avg: 95.0, grade: "A",  trend: "stable" },
  { name: "Jordan Rivera", id: "S1045", a1: 65, a2: 71, avg: 68.0, grade: "D+", trend: "up"     },
  { name: "Sofia Chen",    id: "S1046", a1: 88, a2: 91, avg: 89.5, grade: "B+", trend: "up"     },
  { name: "Eli Brooks",    id: "S1047", a1: 72, a2: 68, avg: 70.0, grade: "C-", trend: "down"   },
];
const adminUsers = [
  { name: "Priya Menon",       role: "Student",    email: "p.menon@univ.edu",  status: "active",   courses: 4, lastLogin: "2h ago"  },
  { name: "Dr. James Carter",  role: "Instructor", email: "j.carter@univ.edu", status: "active",   courses: 2, lastLogin: "1h ago"  },
  { name: "Ava Thornton",      role: "Student",    email: "a.thornton@univ.edu",status: "active",  courses: 3, lastLogin: "4h ago"  },
  { name: "Prof. Linda Walsh", role: "Instructor", email: "l.walsh@univ.edu",  status: "inactive", courses: 3, lastLogin: "3d ago"  },
  { name: "Marcus Lee",        role: "Student",    email: "m.lee@univ.edu",    status: "active",   courses: 4, lastLogin: "30m ago" },
  { name: "Sarah Kim",         role: "Admin",      email: "s.kim@univ.edu",    status: "active",   courses: 0, lastLogin: "10m ago" },
];
const activityLog = [
  { action: "Assessment published", user: "Dr. James Carter", target: "Algorithms Midterm",      time: "2 min ago",  type: "publish" },
  { action: "User registered",      user: "Noah Patel",       target: "Student account created", time: "14 min ago", type: "user"    },
  { action: "Grade override",       user: "Prof. Linda Walsh",target: "ENG 201 – Final Essay",   time: "1h ago",     type: "grade"   },
  { action: "Course created",       user: "Sarah Kim",        target: "Advanced ML — Fall 2026", time: "2h ago",     type: "course"  },
  { action: "Activity flagged",     user: "System",           target: "Suspicious pattern BIO 101",time: "3h ago",   type: "alert"   },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function statusBadge(status: string) {
  const map: Record<string, string> = {
    upcoming:  "bg-blue-500/15 text-blue-400 border border-blue-500/25",
    overdue:   "bg-red-500/15 text-red-400 border border-red-500/25",
    completed: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25",
    active:    "bg-blue-500/15 text-blue-400 border border-blue-500/25",
    graded:    "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25",
    draft:     "bg-amber-500/15 text-amber-400 border border-amber-500/25",
    inactive:  "bg-zinc-500/15 text-zinc-400 border border-zinc-500/25",
  };
  return map[status] ?? "bg-zinc-500/15 text-zinc-400";
}

function scoreClasses(score: number): { text: string; bg: string } {
  if (score >= 90) return { text: "text-emerald-400", bg: "bg-emerald-500/15" };
  if (score >= 80) return { text: "text-blue-400",    bg: "bg-blue-500/15"    };
  if (score >= 70) return { text: "text-amber-400",   bg: "bg-amber-500/15"   };
  return                  { text: "text-red-400",     bg: "bg-red-500/15"     };
}

// ── Shared UI ─────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, icon: Icon, color = "blue", trend }: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color?: "blue"|"teal"|"amber"|"purple"; trend?: "up"|"down";
}) {
  const iconColors = {
    blue:   "bg-blue-500/15 text-blue-400",
    teal:   "bg-teal-500/15 text-teal-400",
    amber:  "bg-amber-500/15 text-amber-400",
    purple: "bg-purple-500/15 text-purple-400",
  };
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">{label}</span>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconColors[color]}`}><Icon size={14} /></div>
      </div>
      <div className="flex items-end gap-2">
        <span className="text-[2rem] font-bold text-foreground tracking-tight leading-none">{value}</span>
        {trend && (
          <span className={`text-xs mb-0.5 flex items-center gap-0.5 font-mono ${trend === "up" ? "text-emerald-400" : "text-red-400"}`}>
            {trend === "up" ? <ArrowUp size={10} /> : <ArrowDown size={10} />}
            {trend === "up" ? "+3.2%" : "-1.1%"}
          </span>
        )}
      </div>
      {sub && <span className="text-xs text-muted-foreground leading-none">{sub}</span>}
    </div>
  );
}

function ChartTip({ active, payload, label }: {
  active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1A2D4A] border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl">
      {label && <p className="text-muted-foreground mb-1.5 font-mono">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-mono">
          {p.name}: <span className="text-foreground font-semibold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

// ── Landing Page ──────────────────────────────────────────────────────────────

function LandingPage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const features = [
    {
      role: "Students",
      icon: GraduationCap,
      gradient: "from-violet-600 via-purple-600 to-indigo-600",
      glow: "shadow-violet-500/25",
      border: "border-violet-500/30",
      iconBg: "bg-violet-500/20 text-violet-300",
      tag: "bg-violet-500/15 text-violet-300 border-violet-500/30",
      items: ["Track scores & GPA in real time", "View upcoming assessments", "Monitor performance trends", "Access grade reports instantly"],
    },
    {
      role: "Instructors",
      icon: BookOpen,
      gradient: "from-cyan-500 via-teal-500 to-emerald-500",
      glow: "shadow-teal-500/25",
      border: "border-teal-500/30",
      iconBg: "bg-teal-500/20 text-teal-300",
      tag: "bg-teal-500/15 text-teal-300 border-teal-500/30",
      items: ["Create & publish assessments", "Auto-grade submissions", "Manage class gradebook", "Analyse class performance"],
    },
    {
      role: "Admins",
      icon: Shield,
      gradient: "from-orange-500 via-amber-500 to-yellow-400",
      glow: "shadow-amber-500/25",
      border: "border-amber-500/30",
      iconBg: "bg-amber-500/20 text-amber-300",
      tag: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      items: ["Oversee platform health", "Manage users & roles", "View platform analytics", "Configure courses & access"],
    },
  ];

  const stats = [
    { value: "2,240+", label: "Active Users",     color: "text-violet-400" },
    { value: "48",     label: "Live Courses",     color: "text-cyan-400"   },
    { value: "710",    label: "Tests This Month", color: "text-emerald-400"},
    { value: "78%",    label: "Pass Rate",        color: "text-amber-400"  },
  ];

  return (
    <div
      className="min-h-screen overflow-y-auto"
      style={{
        background: "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,60,255,0.35) 0%, transparent 70%), radial-gradient(ellipse 60% 50% at 80% 60%, rgba(6,182,212,0.2) 0%, transparent 60%), #0B1120",
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-white/8 backdrop-blur-md bg-[#0B1120]/70">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg,#7C3AED,#4F7CFF)" }}>
              <GraduationCap size={16} className="text-white" />
            </div>
            <span className="text-base font-bold text-white">AssessIQ</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate("login")}
              className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={() => onNavigate("signup")}
              className="px-4 py-2 text-sm font-semibold text-white rounded-lg transition-all hover:opacity-90 hover:scale-105"
              style={{ background: "linear-gradient(135deg,#7C3AED,#4F7CFF)" }}
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-300 text-xs font-medium mb-8">
          <Zap size={11} />
          Unified Assessment Platform — Spring 2026
        </div>
        <h1 className="text-5xl lg:text-7xl font-bold leading-tight mb-6">
          <span className="text-white">Assess.</span>{" "}
          <span style={{ background: "linear-gradient(135deg,#A78BFA,#60A5FA,#34D399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Learn.
          </span>{" "}
          <span className="text-white">Excel.</span>
        </h1>
        <p className="text-lg text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
          One platform for students tracking progress, instructors managing assessments, and admins overseeing everything — beautifully unified.
        </p>
        <div className="flex items-center justify-center gap-4 flex-wrap">
          <button
            onClick={() => onNavigate("signup")}
            className="group flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white shadow-lg transition-all hover:scale-105 hover:shadow-violet-500/40"
            style={{ background: "linear-gradient(135deg,#7C3AED,#4F7CFF)" }}
          >
            Start for Free
            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
          <button
            onClick={() => onNavigate("login")}
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold text-white/80 border border-white/15 bg-white/5 hover:bg-white/10 transition-all"
          >
            <LogIn size={14} />
            Sign In
          </button>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px mt-20 rounded-2xl overflow-hidden border border-white/8 bg-white/8">
          {stats.map((s) => (
            <div key={s.label} className="bg-[#111D35]/90 backdrop-blur-sm px-6 py-5 text-center">
              <p className={`text-3xl font-bold ${s.color} mb-1`}>{s.value}</p>
              <p className="text-xs text-white/50 font-mono uppercase tracking-wider">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature cards */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">Built for every role</h2>
          <p className="text-white/50 text-sm">A tailored experience for everyone on campus.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.role}
                className={`relative rounded-2xl border ${f.border} bg-[#111D35]/80 backdrop-blur-sm p-7 flex flex-col gap-5 shadow-xl ${f.glow} hover:scale-[1.02] transition-transform cursor-pointer`}
              >
                <div className="absolute inset-0 rounded-2xl opacity-5 pointer-events-none" style={{ background: `linear-gradient(135deg, ${f.gradient.replace("from-","").replace("via-","").replace("to-","")})` }} />
                <div className="flex items-center gap-3">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${f.iconBg}`}>
                    <Icon size={20} />
                  </div>
                  <div>
                    <span className={`text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded border ${f.tag}`}>{f.role}</span>
                  </div>
                </div>
                <ul className="space-y-2.5">
                  {f.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-white/75">
                      <CheckCircle size={14} className="text-white/30 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => onNavigate("signup")}
                  className={`mt-auto w-full py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 bg-gradient-to-r ${f.gradient}`}
                >
                  Join as {f.role.slice(0, -1)}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Highlight strip */}
      <section className="border-y border-white/8" style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.08))" }}>
        <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-white mb-4">Everything in one place</h2>
            <p className="text-white/55 leading-relaxed mb-8">
              From creating a quiz to analysing class-wide performance trends, AssessIQ removes the friction between teaching and measuring learning outcomes.
            </p>
            <div className="space-y-3">
              {[
                { icon: BarChartIcon, label: "Real-time analytics & reporting", color: "text-violet-400 bg-violet-500/15" },
                { icon: Globe,        label: "Accessible from any device",      color: "text-cyan-400 bg-cyan-500/15"    },
                { icon: CheckSquare,  label: "Automated grading & feedback",    color: "text-emerald-400 bg-emerald-500/15" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${item.color}`}>
                      <Icon size={15} />
                    </div>
                    <span className="text-sm text-white/75">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Avg Score Improvement", value: "+14%", color: "from-violet-600 to-indigo-600" },
              { label: "Time Saved per Week",   value: "4.2h",  color: "from-cyan-500 to-teal-500"    },
              { label: "Assessment Completion", value: "96%",   color: "from-emerald-500 to-green-500" },
              { label: "Instructor Efficiency", value: "2.3×",  color: "from-orange-500 to-amber-500" },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-white/8 bg-[#111D35]/70 p-5">
                <p className={`text-2xl font-bold mb-1 bg-gradient-to-r ${s.color} bg-clip-text`} style={{ WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{s.value}</p>
                <p className="text-xs text-white/50">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA footer */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h2 className="text-4xl font-bold text-white mb-4">Ready to get started?</h2>
        <p className="text-white/50 mb-8">Join 2,240+ users already on AssessIQ.</p>
        <button
          onClick={() => onNavigate("signup")}
          className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-base font-bold text-white shadow-2xl hover:scale-105 transition-all"
          style={{ background: "linear-gradient(135deg,#7C3AED,#4F7CFF,#06B6D4)" }}
        >
          Create Free Account
          <ArrowRight size={16} />
        </button>
      </section>

      <footer className="border-t border-white/8 text-center py-6">
        <p className="text-xs text-white/30 font-mono">© 2026 AssessIQ · Unified Assessment Platform</p>
      </footer>
    </div>
  );
}

// ── Auth shared panel ─────────────────────────────────────────────────────────

function AuthPanel({ title, subtitle, gradient }: { title: string; subtitle: string; gradient: string }) {
  return (
    <div
      className="hidden lg:flex flex-col justify-between p-10 relative overflow-hidden"
      style={{ background: gradient }}
    >
      {/* Blobs */}
      <div className="absolute top-[-60px] left-[-60px] w-64 h-64 rounded-full opacity-20 blur-3xl bg-white" />
      <div className="absolute bottom-[-40px] right-[-40px] w-56 h-56 rounded-full opacity-15 blur-3xl bg-white" />

      <div className="relative z-10 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
          <GraduationCap size={16} className="text-white" />
        </div>
        <span className="text-base font-bold text-white">AssessIQ</span>
      </div>

      <div className="relative z-10">
        <h2 className="text-3xl font-bold text-white mb-3 leading-tight">{title}</h2>
        <p className="text-white/70 text-sm leading-relaxed mb-8">{subtitle}</p>
        <div className="space-y-3">
          {["Smart auto-grading engine", "Role-based dashboards", "Real-time performance tracking"].map((t) => (
            <div key={t} className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                <CheckCircle size={11} className="text-white" />
              </div>
              <span className="text-sm text-white/80">{t}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 flex items-center gap-3 bg-white/10 rounded-xl p-4 border border-white/20">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
          <Star size={14} className="text-yellow-300" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">"AssessIQ transformed how I track student progress."</p>
          <p className="text-xs text-white/60 mt-0.5">— Dr. Sarah Okonkwo, CS Department</p>
        </div>
      </div>
    </div>
  );
}

// ── Login Page ────────────────────────────────────────────────────────────────

function LoginPage({ onNavigate }: { onNavigate: (p: Page, role?: Role) => void }) {
  const [selectedRole, setSelectedRole] = useState<Role>("student");
  const [email, setEmail]               = useState("");
  const [password, setPassword]         = useState("");
  const [showPass, setShowPass]         = useState(false);

  const roles: { id: Role; label: string; icon: React.ElementType; color: string; bg: string }[] = [
    { id: "student",    label: "Student",    icon: GraduationCap, color: "text-violet-400", bg: "bg-violet-500/15 border-violet-500/40" },
    { id: "instructor", label: "Instructor", icon: BookOpen,       color: "text-cyan-400",   bg: "bg-cyan-500/15 border-cyan-500/40"     },
    { id: "admin",      label: "Admin",      icon: Shield,         color: "text-amber-400",  bg: "bg-amber-500/15 border-amber-500/40"   },
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "radial-gradient(ellipse 80% 60% at 30% 40%, rgba(99,60,255,0.25) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 60%, rgba(6,182,212,0.15) 0%, transparent 60%), #0B1120", fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      <div className="w-full max-w-4xl grid lg:grid-cols-2 rounded-2xl overflow-hidden shadow-2xl border border-white/8">
        <AuthPanel
          title="Welcome back to AssessIQ"
          subtitle="Sign in to access your personalised dashboard, assessments, and analytics."
          gradient="linear-gradient(135deg, #4C1D95, #1E40AF, #0E7490)"
        />

        {/* Form */}
        <div className="bg-[#111D35] p-8 lg:p-10 flex flex-col justify-center">
          <button
            onClick={() => onNavigate("landing")}
            className="text-xs text-white/40 hover:text-white/70 transition-colors mb-8 flex items-center gap-1 w-fit"
          >
            ← Back to home
          </button>

          <h2 className="text-2xl font-bold text-white mb-1">Sign in</h2>
          <p className="text-sm text-white/50 mb-7">Select your role and enter your credentials.</p>

          {/* Role picker */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {roles.map((r) => {
              const Icon = r.icon;
              const active = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRole(r.id)}
                  className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border text-xs font-semibold transition-all ${
                    active ? `${r.bg} ${r.color}` : "border-white/8 text-white/40 hover:border-white/20 hover:text-white/60"
                  }`}
                >
                  <Icon size={16} />
                  {r.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">Email address</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-violet-500/60 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-10 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-violet-500/60 transition-colors"
                />
                <button onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate("app", selectedRole)}
            className="mt-6 w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 hover:scale-[1.02] shadow-lg flex items-center justify-center gap-2"
            style={{ background: "linear-gradient(135deg,#7C3AED,#4F7CFF)" }}
          >
            <LogIn size={15} />
            Sign In as {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}
          </button>

          <p className="text-center text-xs text-white/40 mt-6">
            No account?{" "}
            <button onClick={() => onNavigate("signup")} className="text-violet-400 hover:text-violet-300 transition-colors font-semibold">
              Create one free
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Signup Page ───────────────────────────────────────────────────────────────

function SignupPage({ onNavigate }: { onNavigate: (p: Page, role?: Role) => void }) {
  const [selectedRole, setSelectedRole] = useState<Role>("student");
  const [name, setName]                 = useState("");
  const [email, setEmail]               = useState("");
  const [password, setPassword]         = useState("");
  const [showPass, setShowPass]         = useState(false);

  const roles: { id: Role; label: string; desc: string; icon: React.ElementType; gradient: string; border: string; textActive: string }[] = [
    { id: "student",    label: "Student",    desc: "Track grades & assessments", icon: GraduationCap, gradient: "from-violet-600 to-indigo-600",  border: "border-violet-500/50",  textActive: "text-violet-300" },
    { id: "instructor", label: "Instructor", desc: "Create & manage exams",      icon: BookOpen,       gradient: "from-cyan-500 to-teal-500",      border: "border-cyan-500/50",    textActive: "text-cyan-300"   },
    { id: "admin",      label: "Admin",      desc: "Oversee the platform",       icon: Shield,         gradient: "from-amber-500 to-orange-500",   border: "border-amber-500/50",   textActive: "text-amber-300"  },
  ];

  const active = roles.find((r) => r.id === selectedRole)!;

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "radial-gradient(ellipse 70% 60% at 70% 40%, rgba(6,182,212,0.2) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 20% 60%, rgba(124,58,237,0.2) 0%, transparent 60%), #0B1120", fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
    >
      <div className="w-full max-w-4xl grid lg:grid-cols-2 rounded-2xl overflow-hidden shadow-2xl border border-white/8">
        <AuthPanel
          title="Start your journey with AssessIQ"
          subtitle="Create your account and join thousands of students and educators already on the platform."
          gradient="linear-gradient(135deg, #0E7490, #1E40AF, #4C1D95)"
        />

        {/* Form */}
        <div className="bg-[#111D35] p-8 lg:p-10 flex flex-col justify-center">
          <button
            onClick={() => onNavigate("landing")}
            className="text-xs text-white/40 hover:text-white/70 transition-colors mb-8 flex items-center gap-1 w-fit"
          >
            ← Back to home
          </button>

          <h2 className="text-2xl font-bold text-white mb-1">Create account</h2>
          <p className="text-sm text-white/50 mb-6">Choose your role to personalise your experience.</p>

          {/* Role cards */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {roles.map((r) => {
              const Icon = r.icon;
              const isActive = selectedRole === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRole(r.id)}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border transition-all ${
                    isActive
                      ? `${r.border} bg-white/5 ${r.textActive}`
                      : "border-white/8 text-white/40 hover:border-white/20 hover:text-white/60"
                  }`}
                >
                  <Icon size={16} />
                  <span className="text-[11px] font-bold">{r.label}</span>
                  <span className="text-[9px] opacity-70 text-center leading-tight hidden sm:block">{r.desc}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">Full name</label>
              <div className="relative">
                <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  placeholder="Alex Rivera"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-cyan-500/60 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">Email address</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-cyan-500/60 transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/60 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type={showPass ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-10 py-3 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-cyan-500/60 transition-colors"
                />
                <button onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate("app", selectedRole)}
            className={`mt-6 w-full py-3.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 hover:scale-[1.02] shadow-lg flex items-center justify-center gap-2 bg-gradient-to-r ${active.gradient}`}
          >
            <UserPlus size={15} />
            Create {active.label} Account
          </button>

          <p className="text-center text-xs text-white/40 mt-5">
            Already have an account?{" "}
            <button onClick={() => onNavigate("login")} className="text-cyan-400 hover:text-cyan-300 transition-colors font-semibold">
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Dashboard sections (unchanged) ────────────────────────────────────────────

function StudentOverview() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="GPA"        value="3.72" sub="Current semester"       icon={Award}       color="teal"   trend="up" />
        <StatCard label="Completed"  value="12"   sub="Assessments this term"  icon={CheckCircle} color="blue"              />
        <StatCard label="Avg Score"  value="87%"  sub="Across all courses"     icon={TrendingUp}  color="amber"  trend="up" />
        <StatCard label="Class Rank" value="#14"  sub="of 87 students"         icon={Users}       color="purple"            />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-semibold text-foreground">Performance Trend</h3>
            <span className="text-[11px] text-muted-foreground font-mono">Last 6 months</span>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={performanceTrend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="stu-perf-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#4F7CFF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#4F7CFF" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "#8B9EC0", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#8B9EC0", fontSize: 11, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} domain={[60, 100]} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="score" name="Score" stroke="#4F7CFF" strokeWidth={2.5} fill="url(#stu-perf-grad)" dot={{ fill: "#4F7CFF", r: 3, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Upcoming</h3>
            <span className="text-[11px] text-blue-400 cursor-pointer hover:text-blue-300 transition-colors">View all</span>
          </div>
          <div className="space-y-2.5">
            {studentAssessments.filter((a) => a.status === "upcoming" || a.status === "overdue").map((a) => (
              <div key={a.id} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/40 hover:bg-secondary/70 transition-colors cursor-pointer">
                <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${a.status === "overdue" ? "bg-red-400" : "bg-blue-400"}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">{a.title}</p>
                  <p className="text-[11px] text-muted-foreground font-mono">{a.course} · {a.due}</p>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono flex-shrink-0 ${statusBadge(a.status)}`}>{a.type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground">Recent Grades</h3>
          <span className="text-[11px] text-muted-foreground font-mono">Sorted by date</span>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {["Assessment", "Course", "Score", "Grade", "Date"].map((h) => (
                <th key={h} className="text-left text-[10px] font-mono uppercase tracking-widest text-muted-foreground pb-3 pr-4 last:text-right last:pr-0">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentGrades.map((g) => {
              const sc = scoreClasses(g.score);
              return (
                <tr key={g.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors">
                  <td className="py-3 pr-4 text-xs text-foreground">{g.title}</td>
                  <td className="py-3 pr-4 text-[11px] text-muted-foreground font-mono">{g.course}</td>
                  <td className={`py-3 pr-4 text-xs font-mono font-semibold ${sc.text}`}>{g.score}%</td>
                  <td className="py-3 pr-4"><span className={`text-[11px] font-mono px-2 py-0.5 rounded ${sc.text} ${sc.bg}`}>{g.grade}</span></td>
                  <td className="py-3 text-right text-[11px] text-muted-foreground font-mono">{g.date}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StudentAssessments() {
  const [filter, setFilter] = useState<"all"|"upcoming"|"completed"|"overdue">("all");
  const filtered = filter === "all" ? studentAssessments : studentAssessments.filter((a) => a.status === filter);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        {(["all","upcoming","completed","overdue"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
            {f}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map((a) => (
          <div key={a.id} className="bg-card border border-border rounded-xl p-4 hover:border-primary/30 transition-colors cursor-pointer">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-mono ${statusBadge(a.status)}`}>{a.status}</span>
                  <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">{a.type}</span>
                </div>
                <h3 className="text-sm font-semibold text-foreground">{a.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5 font-mono">{a.course}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-[10px] text-muted-foreground font-mono uppercase">Due</p>
                <p className="text-xs font-mono text-foreground">{a.due}</p>
                <p className="text-[11px] text-muted-foreground mt-1 font-mono">{a.duration}</p>
              </div>
            </div>
            {a.status === "upcoming" && (
              <div className="mt-3 pt-3 border-t border-border/50">
                <button className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity font-medium">Start Assessment</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function StudentGrades() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-5">Score Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={[{ range:"90–100",count:3},{range:"80–89",count:5},{range:"70–79",count:2},{range:"60–69",count:1},{range:"<60",count:0}]} margin={{top:0,right:0,left:-20,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="range" tick={{ fill:"#8B9EC0",fontSize:10,fontFamily:"JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:"#8B9EC0",fontSize:10,fontFamily:"JetBrains Mono" }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="count" name="Assessments" fill="#4F7CFF" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">By Course</h3>
          <div className="space-y-4">
            {[{ course:"CS 401 — Algorithms",avg:89,grade:"B+"},{course:"MATH 301 — Calculus III",avg:76,grade:"C+"},{course:"ENG 201 — Modern Lit",avg:91,grade:"A-"},{course:"BIO 101 — Cell Biology",avg:88,grade:"B+"}].map((c) => {
              const sc = scoreClasses(c.avg);
              return (
                <div key={c.course}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-foreground">{c.course}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-mono ${sc.text}`}>{c.avg}%</span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${sc.text} ${sc.bg}`}>{c.grade}</span>
                    </div>
                  </div>
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width:`${c.avg}%`, backgroundColor: c.avg>=90?"#34d399":c.avg>=80?"#60a5fa":c.avg>=70?"#fbbf24":"#f87171" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function InstructorOverview() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Students" value="56"  sub="Across 2 courses"     icon={Users}       color="blue"              />
        <StatCard label="Active Courses" value="2"   sub="CS 401 · CS 501"      icon={BookOpen}    color="teal"              />
        <StatCard label="Assessments"    value="8"   sub="5 graded, 3 pending"  icon={ClipboardList}color="amber"            />
        <StatCard label="Class Avg"      value="83%" sub="+4% from last term"   icon={TrendingUp}  color="purple" trend="up" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-semibold text-foreground">Average Score by Course</h3>
            <span className="text-[11px] text-muted-foreground font-mono">Spring 2026</span>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={classPerformance} margin={{ top:0,right:0,left:-20,bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="course" tick={{ fill:"#8B9EC0",fontSize:11,fontFamily:"JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:"#8B9EC0",fontSize:11,fontFamily:"JetBrains Mono" }} axisLine={false} tickLine={false} domain={[50,100]} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="avg" name="Avg Score" fill="#4F7CFF" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 flex flex-col">
          <h3 className="text-sm font-semibold text-foreground mb-4">Assessment Status</h3>
          <div className="space-y-3 flex-1">
            {[{ label:"Draft",count:1,color:"bg-amber-400",text:"text-amber-400"},{label:"Active",count:2,color:"bg-blue-400",text:"text-blue-400"},{label:"Graded",count:5,color:"bg-emerald-400",text:"text-emerald-400"}].map((s) => (
              <div key={s.label} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/40">
                <div className={`w-2 h-2 rounded-full ${s.color} flex-shrink-0`} />
                <span className="text-xs text-muted-foreground flex-1">{s.label}</span>
                <span className={`text-sm font-bold font-mono ${s.text}`}>{s.count}</span>
              </div>
            ))}
          </div>
          <button className="mt-4 w-full flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 rounded-lg py-2.5 text-xs font-semibold transition-colors">
            <Plus size={12} />Create Assessment
          </button>
        </div>
      </div>
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground">All Assessments</h3>
          <button className="flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity"><Plus size={12} />New</button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {["Title","Course","Submissions","Avg Score","Due","Status"].map((h) => (
                <th key={h} className="text-left text-[10px] font-mono uppercase tracking-widest text-muted-foreground pb-3 pr-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {instructorAssessmentsList.map((a) => (
              <tr key={a.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors cursor-pointer">
                <td className="py-3 pr-4 text-xs text-foreground font-medium">{a.title}</td>
                <td className="py-3 pr-4 text-[11px] text-muted-foreground font-mono">{a.course}</td>
                <td className="py-3 pr-4 text-xs font-mono text-foreground">{a.submissions}/{a.students}</td>
                <td className={`py-3 pr-4 text-xs font-mono font-semibold ${a.avg ? scoreClasses(a.avg).text : "text-muted-foreground"}`}>{a.avg ? `${a.avg}%` : "—"}</td>
                <td className="py-3 pr-4 text-[11px] text-muted-foreground font-mono">{a.due}</td>
                <td className="py-3"><span className={`text-[10px] px-2 py-0.5 rounded font-mono ${statusBadge(a.status)}`}>{a.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InstructorGradebook() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input placeholder="Search students..." className="w-full bg-card border border-border rounded-lg pl-8 pr-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors" />
        </div>
        <select className="bg-card border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none">
          <option>CS 401 — Algorithms</option><option>CS 501 — Advanced CS</option>
        </select>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/40">
              {["Student","Lab 1","Midterm","Average","Grade","Trend"].map((h,i) => (
                <th key={h} className={`text-[10px] font-mono uppercase tracking-widest text-muted-foreground p-4 ${i===0?"text-left":"text-center"}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {gradebookData.map((s) => {
              const avgSc = scoreClasses(s.avg);
              return (
                <tr key={s.id} className="border-b border-border/40 hover:bg-secondary/30 transition-colors">
                  <td className="p-4"><p className="text-xs font-semibold text-foreground">{s.name}</p><p className="text-[10px] text-muted-foreground font-mono">{s.id}</p></td>
                  <td className={`p-4 text-center text-xs font-mono ${scoreClasses(s.a1).text}`}>{s.a1}</td>
                  <td className={`p-4 text-center text-xs font-mono ${scoreClasses(s.a2).text}`}>{s.a2}</td>
                  <td className={`p-4 text-center text-xs font-mono font-bold ${avgSc.text}`}>{s.avg.toFixed(1)}</td>
                  <td className="p-4 text-center"><span className={`text-[10px] font-mono px-2 py-0.5 rounded ${avgSc.text} ${avgSc.bg}`}>{s.grade}</span></td>
                  <td className="p-4 text-center">
                    {s.trend==="up"?<ArrowUp size={13} className="text-emerald-400 mx-auto"/>:s.trend==="down"?<ArrowDown size={13} className="text-red-400 mx-auto"/>:<span className="text-[11px] text-muted-foreground font-mono">—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InstructorStudents() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="CS 401 Students"  value="34"  sub="3 at risk"      icon={Users}       color="blue"  />
        <StatCard label="CS 501 Students"  value="22"  sub="1 at risk"      icon={Users}       color="teal"  />
        <StatCard label="Avg Attendance"   value="91%" sub="Last 4 weeks"   icon={CheckCircle} color="amber" />
      </div>
      <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-center h-48">
        <p className="text-sm text-muted-foreground">Full student roster coming soon</p>
      </div>
    </div>
  );
}

function AdminOverview() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users"     value="2,240" sub="+12% this month"      icon={Users}       color="blue"   trend="up" />
        <StatCard label="Active Courses"  value="48"    sub="Spring 2026"           icon={BookOpen}    color="teal"              />
        <StatCard label="Tests This Month"value="710"   sub="Across all courses"    icon={ClipboardList}color="amber" trend="up" />
        <StatCard label="Pass Rate"       value="78%"   sub="+3% vs last month"     icon={TrendingUp}  color="purple" trend="up" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-semibold text-foreground">Platform Growth</h3>
            <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />Students</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-teal-400 inline-block" />Assessments</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={platformGrowth} margin={{ top:0,right:0,left:-20,bottom:0 }}>
              <defs>
                <linearGradient id="adm-students-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#4F7CFF" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#4F7CFF" stopOpacity={0}    />
                </linearGradient>
                <linearGradient id="adm-assessments-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#0ED9B8" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0ED9B8" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="month" tick={{ fill:"#8B9EC0",fontSize:11,fontFamily:"JetBrains Mono" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:"#8B9EC0",fontSize:11,fontFamily:"JetBrains Mono" }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="students"    name="Students"    stroke="#4F7CFF" strokeWidth={2} fill="url(#adm-students-grad)"    />
              <Area type="monotone" dataKey="assessments" name="Assessments" stroke="#0ED9B8" strokeWidth={2} fill="url(#adm-assessments-grad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">User Distribution</h3>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={userDistribution} cx="50%" cy="50%" innerRadius={38} outerRadius={58} dataKey="value" strokeWidth={0}>
                {userDistribution.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<ChartTip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-3">
            {userDistribution.map((u) => (
              <div key={u.name} className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: u.color }} />
                <span className="text-muted-foreground flex-1">{u.name}</span>
                <span className="font-mono text-foreground font-semibold">{u.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-3.5">
            {activityLog.map((item, i) => {
              const iconMap: Record<string, React.ElementType> = { publish:FileText,user:UserCheck,grade:Award,course:BookOpen,alert:AlertTriangle };
              const colorMap: Record<string, string> = { publish:"text-blue-400 bg-blue-500/10",user:"text-teal-400 bg-teal-500/10",grade:"text-amber-400 bg-amber-500/10",course:"text-purple-400 bg-purple-500/10",alert:"text-red-400 bg-red-500/10" };
              const Icon = iconMap[item.type] ?? Activity;
              return (
                <div key={i} className="flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${colorMap[item.type]}`}><Icon size={13} /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground">{item.action}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{item.user} · {item.target}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono flex-shrink-0 whitespace-nowrap">{item.time}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">System Health</h3>
          <div className="space-y-4">
            {[{ label:"API Response Time",value:"142 ms",ok:true,pct:85},{label:"Assessment Engine",value:"Online",ok:true,pct:100},{label:"Storage Used",value:"68%",ok:false,pct:68},{label:"Active Sessions",value:"247",ok:true,pct:47}].map((s) => (
              <div key={s.label}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs text-muted-foreground">{s.label}</span>
                  <span className={`text-xs font-mono font-semibold ${s.ok?"text-emerald-400":"text-amber-400"}`}>{s.value}</span>
                </div>
                <div className="h-1 bg-secondary rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${s.ok?"bg-emerald-400":"bg-amber-400"}`} style={{ width:`${s.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminUsers() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-48 relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input placeholder="Search users..." className="w-full bg-card border border-border rounded-lg pl-8 pr-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors" />
        </div>
        <select className="bg-card border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none">
          <option>All Roles</option><option>Student</option><option>Instructor</option><option>Admin</option>
        </select>
        <button className="flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity"><Plus size={12} />Add User</button>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/40">
              {["Name","Role","Email","Courses","Last Login","Status",""].map((h) => (
                <th key={h} className="text-left text-[10px] font-mono uppercase tracking-widest text-muted-foreground p-4">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {adminUsers.map((u, i) => (
              <tr key={i} className="border-b border-border/40 hover:bg-secondary/30 transition-colors">
                <td className="p-4 text-xs font-semibold text-foreground">{u.name}</td>
                <td className="p-4">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-mono border ${u.role==="Admin"?"bg-amber-500/15 text-amber-400 border-amber-500/25":u.role==="Instructor"?"bg-teal-500/15 text-teal-400 border-teal-500/25":"bg-blue-500/15 text-blue-400 border-blue-500/25"}`}>{u.role}</span>
                </td>
                <td className="p-4 text-[11px] text-muted-foreground font-mono">{u.email}</td>
                <td className="p-4 text-xs font-mono text-foreground">{u.courses||"—"}</td>
                <td className="p-4 text-[11px] text-muted-foreground font-mono">{u.lastLogin}</td>
                <td className="p-4"><span className={`text-[10px] px-2 py-0.5 rounded font-mono ${statusBadge(u.status)}`}>{u.status}</span></td>
                <td className="p-4"><button className="text-muted-foreground hover:text-foreground transition-colors"><MoreHorizontal size={14} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminCourses() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Active Courses"    value="48"    sub="Spring 2026"           icon={BookOpen} color="blue"  />
        <StatCard label="Total Enrollments" value="1,847" sub="Across all courses"    icon={Users}    color="teal"  />
        <StatCard label="Avg Class Size"    value="38"    sub="Students per course"   icon={Activity} color="amber" />
      </div>
      <div className="bg-card border border-border rounded-xl p-5 flex items-center justify-center h-48">
        <p className="text-sm text-muted-foreground">Full course catalog coming soon</p>
      </div>
    </div>
  );
}

// ── Dashboard shell ───────────────────────────────────────────────────────────

function Dashboard({ role, onNavigate }: { role: Role; onNavigate: (p: Page) => void }) {
  const [currentRole, setCurrentRole] = useState<Role>(role);
  const [section, setSection]         = useState<string>("overview");

  const nav     = NAV_CONFIG[currentRole];
  const profile = ROLE_PROFILES[currentRole];

  function handleRoleChange(r: Role) { setCurrentRole(r); setSection("overview"); }

  function renderContent() {
    if (currentRole === "student") {
      if (section === "overview")     return <StudentOverview />;
      if (section === "assessments")  return <StudentAssessments />;
      if (section === "grades")       return <StudentGrades />;
    }
    if (currentRole === "instructor") {
      if (section === "overview")     return <InstructorOverview />;
      if (section === "gradebook")    return <InstructorGradebook />;
      if (section === "students")     return <InstructorStudents />;
    }
    if (currentRole === "admin") {
      if (section === "overview")     return <AdminOverview />;
      if (section === "users")        return <AdminUsers />;
      if (section === "courses")      return <AdminCourses />;
    }
    return (
      <div className="flex items-center justify-center h-48 bg-card border border-border rounded-xl">
        <p className="text-sm text-muted-foreground">Section coming soon</p>
      </div>
    );
  }

  const roleBadgeColors: Record<Role, string> = {
    student:    "bg-blue-500/15 text-blue-400",
    instructor: "bg-teal-500/15 text-teal-400",
    admin:      "bg-amber-500/15 text-amber-400",
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden" style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-card border-r border-border flex flex-col">
        <div className="px-4 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg,#7C3AED,#4F7CFF)" }}>
              <GraduationCap size={16} className="text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground leading-none">AssessIQ</p>
              <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">Unified Platform</p>
            </div>
          </div>
        </div>

        <div className="px-3 pt-3 pb-2 border-b border-border">
          <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground px-2 mb-2">Switch Role</p>
          <div className="space-y-0.5">
            {(["student","instructor","admin"] as Role[]).map((r) => (
              <button key={r} onClick={() => handleRoleChange(r)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors flex items-center gap-2 ${currentRole===r?"bg-primary/15 text-primary":"text-muted-foreground hover:text-foreground hover:bg-secondary"}`}>
                {r==="student"?<Users size={12}/>:r==="instructor"?<BookOpen size={12}/>:<Shield size={12}/>}
                {r.charAt(0).toUpperCase()+r.slice(1)}
                {currentRole===r && <span className={`ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded ${roleBadgeColors[r]}`}>active</span>}
              </button>
            ))}
          </div>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button key={item.id} onClick={() => setSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${active?"bg-primary text-white":"text-muted-foreground hover:text-foreground hover:bg-secondary"}`}>
                <Icon size={14} />{item.label}
              </button>
            );
          })}
        </nav>

        <div className="px-3 py-3 border-t border-border">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-bold text-primary">{profile.avatar}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">{profile.name}</p>
              <p className="text-[10px] text-muted-foreground truncate font-mono">{profile.email}</p>
            </div>
            <button onClick={() => onNavigate("landing")} title="Sign out" className="text-muted-foreground hover:text-foreground transition-colors flex-shrink-0">
              <Settings size={13} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 flex-shrink-0 border-b border-border bg-card/60 backdrop-blur-sm flex items-center justify-between px-6">
          <div>
            <h1 className="text-sm font-bold text-foreground">{SECTION_TITLES[currentRole][section] ?? section}</h1>
            <p className="text-[11px] text-muted-foreground font-mono">{profile.sub}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input placeholder="Quick search..." className="bg-background border border-border rounded-lg pl-7 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 w-40 transition-colors" />
            </div>
            <button className="relative w-8 h-8 flex items-center justify-center rounded-lg bg-background border border-border text-muted-foreground hover:text-foreground transition-colors">
              <Bell size={14} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-400" />
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.1)_transparent]">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage]   = useState<Page>("landing");
  const [role, setRole]   = useState<Role>("student");

  function navigate(p: Page, r?: Role) {
    if (r) setRole(r);
    setPage(p);
  }

  if (page === "landing") return <LandingPage onNavigate={navigate} />;
  if (page === "login")   return <LoginPage   onNavigate={navigate} />;
  if (page === "signup")  return <SignupPage  onNavigate={navigate} />;
  return <Dashboard role={role} onNavigate={navigate} />;
}
