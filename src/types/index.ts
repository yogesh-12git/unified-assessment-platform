export type Role = 'student' | 'instructor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  department: string;
  instituteCode: string;
  status: 'active' | 'inactive';
  phone?: string;
  joinedDate: string;
  // Student specific
  studentId?: string;
  semester?: string;
  cgpa?: number;
  // Instructor specific
  designation?: string;
  specialization?: string;
}

export type AssessmentType = 'mcq' | 'coding' | 'subjective' | 'mock';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  type: AssessmentType;
  questionText: string;
  options?: QuestionOption[]; // For MCQ
  correctAnswer?: string; // option id or text
  marks: number;
  explanation?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  subject: string;
  // Coding specific
  starterCode?: string;
  testCases?: {
    input: string;
    expectedOutput: string;
    isHidden?: boolean;
  }[];
  language?: string;
}

export interface Assessment {
  id: string;
  title: string;
  code: string;
  subject: string;
  department: string;
  type: AssessmentType;
  instructorId: string;
  instructorName: string;
  totalMarks: number;
  passingMarks: number;
  durationMinutes: number;
  scheduledStartTime: string;
  scheduledEndTime: string;
  isPublished: boolean;
  questions: Question[];
  instructions: string[];
  totalAttemptsAllowed: number;
  status: 'upcoming' | 'active' | 'completed';
}

export interface AssessmentSubmission {
  id: string;
  assessmentId: string;
  studentId: string;
  studentName: string;
  submittedAt: string;
  score: number;
  totalMarks: number;
  percentage: number;
  grade: string;
  status: 'completed' | 'in-progress' | 'evaluated';
  answers: {
    questionId: string;
    answer: string;
    isCorrect?: boolean;
    marksObtained: number;
    feedback?: string;
  }[];
  instructorFeedback?: string;
}

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  department: string;
  instructorId: string;
  instructorName: string;
  description: string;
  deadline: string;
  totalMarks: number;
  createdAt: string;
  attachments?: string[];
  status: 'open' | 'closed' | 'extended';
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  submissionDate: string;
  fileName: string;
  fileSize: string;
  comments?: string;
  marksObtained?: number;
  totalMarks: number;
  grade?: string;
  instructorFeedback?: string;
  status: 'submitted' | 'graded' | 'late';
  rubricScores?: {
    criterion: string;
    score: number;
    maxScore: number;
  }[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  senderName: string;
  senderRole: string;
  targetRole: 'all' | 'students' | 'instructors' | 'individual';
  targetUserId?: string;
  timestamp: string;
  read: boolean;
  type: 'announcement' | 'deadline' | 'grade' | 'system';
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  type: 'exam' | 'assignment' | 'event' | 'holiday';
  subject?: string;
  description?: string;
}

export interface DepartmentStat {
  department: string;
  students: number;
  instructors: number;
  averagePerformance: number;
  assessmentsCount: number;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  headOfDepartment: string;
  courses: string[];
  totalStudents: number;
  totalInstructors: number;
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  action: string;
  userName: string;
  userRole: Role;
  details: string;
}

