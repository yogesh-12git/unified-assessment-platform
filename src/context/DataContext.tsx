import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User,
  Assignment,
  AssignmentSubmission,
  Assessment,
  AssessmentSubmission,
  NotificationItem,
  CalendarEvent,
  Role,
  Department,
  SystemAuditLog,
} from '../types';
import {
  INITIAL_USERS,
  INITIAL_ASSIGNMENTS,
  INITIAL_SUBMISSIONS,
  INITIAL_ASSESSMENTS,
  INITIAL_TEST_SUBMISSIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_DEPARTMENTS,
  INITIAL_LOGS,
} from '../data/demoData';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

interface DataContextType {
  // Users
  users: User[];
  addUser: (user: Omit<User, 'id' | 'joinedDate'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  toggleUserStatus: (id: string) => void;

  // Departments
  departments: Department[];
  addDepartment: (dept: Omit<Department, 'id'>) => void;
  updateDepartment: (id: string, updates: Partial<Department>) => void;
  deleteDepartment: (id: string) => void;

  // Audit Logs
  logs: SystemAuditLog[];
  addAuditLog: (action: string, userName: string, userRole: Role, details: string) => void;

  // Assignments
  assignments: Assignment[];
  createAssignment: (assignment: Omit<Assignment, 'id' | 'createdAt'>) => void;
  updateAssignment: (id: string, updates: Partial<Assignment>) => void;
  deleteAssignment: (id: string) => void;

  // Assignment Submissions
  submissions: AssignmentSubmission[];
  submitAssignment: (assignmentId: string, student: User, fileName: string, comments?: string) => void;
  gradeSubmission: (submissionId: string, marksObtained: number, feedback: string, rubricScores?: { criterion: string; score: number; maxScore: number }[]) => void;
  gradeAssignmentSubmission: (submissionId: string, marksObtained: number, grade: string, feedback: string, rubricScores?: { criterion: string; score: number; maxScore: number }[]) => void;

  // Assessments (Online Tests)
  assessments: Assessment[];
  createAssessment: (assessment: Omit<Assessment, 'id'>) => void;
  updateAssessment: (id: string, updates: Partial<Assessment>) => void;
  deleteAssessment: (id: string) => void;
  togglePublishAssessment: (id: string) => void;

  // Test Submissions
  testSubmissions: AssessmentSubmission[];
  submitAssessmentAnswers: (
    assessmentId: string,
    student: User,
    answers: { questionId: string; answer: string; marksObtained: number; isCorrect?: boolean }[],
    totalScore: number,
    totalMarks: number,
    grade: string
  ) => AssessmentSubmission;

  // Notifications
  notifications: NotificationItem[];
  sendNotification: (notification: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (id: string) => void;

  // Calendar
  calendarEvents: CalendarEvent[];
  addCalendarEvent: (event: Omit<CalendarEvent, 'id'>) => void;

  // Toast
  toasts: ToastMessage[];
  addToast: (type: 'success' | 'error' | 'info' | 'warning', title: string, message: string) => void;
  removeToast: (id: string) => void;
}


const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Users state
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('uap_users');
    const parsed: User[] = saved ? JSON.parse(saved) : INITIAL_USERS;
    return parsed.map((u) => ({
      ...u,
      avatar:
        !u.avatar || u.avatar === 'null' || u.avatar === 'undefined'
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          : u.avatar,
    }));
  });

  // Assignments state
  const [assignments, setAssignments] = useState<Assignment[]>(() => {
    const saved = localStorage.getItem('uap_assignments');
    return saved ? JSON.parse(saved) : INITIAL_ASSIGNMENTS;
  });

  // Submissions state
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>(() => {
    const saved = localStorage.getItem('uap_submissions');
    return saved ? JSON.parse(saved) : INITIAL_SUBMISSIONS;
  });

  // Assessments state
  const [assessments, setAssessments] = useState<Assessment[]>(() => {
    const saved = localStorage.getItem('uap_assessments');
    return saved ? JSON.parse(saved) : INITIAL_ASSESSMENTS;
  });

  // Test Submissions state
  const [testSubmissions, setTestSubmissions] = useState<AssessmentSubmission[]>(() => {
    const saved = localStorage.getItem('uap_test_submissions');
    return saved ? JSON.parse(saved) : INITIAL_TEST_SUBMISSIONS;
  });

  // Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('uap_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  // Calendar state
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem('uap_calendar');
    return saved ? JSON.parse(saved) : INITIAL_CALENDAR_EVENTS;
  });

  // Departments state
  const [departments, setDepartments] = useState<Department[]>(() => {
    const saved = localStorage.getItem('uap_departments');
    return saved ? JSON.parse(saved) : INITIAL_DEPARTMENTS;
  });

  // System audit logs state
  const [logs, setLogs] = useState<SystemAuditLog[]>(() => {
    const saved = localStorage.getItem('uap_logs');
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('uap_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('uap_assignments', JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    localStorage.setItem('uap_submissions', JSON.stringify(submissions));
  }, [submissions]);

  useEffect(() => {
    localStorage.setItem('uap_assessments', JSON.stringify(assessments));
  }, [assessments]);

  useEffect(() => {
    localStorage.setItem('uap_test_submissions', JSON.stringify(testSubmissions));
  }, [testSubmissions]);

  useEffect(() => {
    localStorage.setItem('uap_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('uap_calendar', JSON.stringify(calendarEvents));
  }, [calendarEvents]);

  useEffect(() => {
    localStorage.setItem('uap_departments', JSON.stringify(departments));
  }, [departments]);

  useEffect(() => {
    localStorage.setItem('uap_logs', JSON.stringify(logs));
  }, [logs]);

  const addAuditLog = (action: string, userName: string, userRole: Role, details: string) => {
    const newLog: SystemAuditLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      action,
      userName,
      userRole,
      details,
    };
    setLogs((prev) => [newLog, ...prev]);
  };


  // Toast handler
  const addToast = (type: 'success' | 'error' | 'info' | 'warning', title: string, message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // User Actions
  const addUser = (userData: Omit<User, 'id' | 'joinedDate'>) => {
    const safeAvatar =
      !userData.avatar || userData.avatar === 'null' || userData.avatar === 'undefined' || userData.avatar.trim() === ''
        ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
        : userData.avatar.trim();
    const newUser: User = {
      ...userData,
      id: `usr-${Date.now()}`,
      joinedDate: new Date().toISOString().split('T')[0],
      avatar: safeAvatar,
    };
    setUsers((prev) => [newUser, ...prev]);
    addToast('success', 'User Created', `Successfully enrolled ${newUser.name} as ${newUser.role}.`);
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    const safeUpdates = { ...updates };
    if (safeUpdates.avatar !== undefined) {
      if (
        !safeUpdates.avatar ||
        safeUpdates.avatar === 'null' ||
        safeUpdates.avatar === 'undefined' ||
        safeUpdates.avatar.trim() === ''
      ) {
        safeUpdates.avatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
      }
    }
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...safeUpdates } : u)));
    addToast('success', 'User Updated', 'User profile and credentials updated.');
  };

  const deleteUser = (id: string) => {
    const target = users.find((u) => u.id === id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
    addToast('info', 'User Removed', `${target?.name || 'User'} has been removed from the directory.`);
  };

  const toggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          const nextStatus = u.status === 'active' ? 'inactive' : 'active';
          addToast('info', 'Account Status Changed', `${u.name} is now ${nextStatus}.`);
          return { ...u, status: nextStatus };
        }
        return u;
      })
    );
  };

  // Assignment Actions
  const createAssignment = (assignmentData: Omit<Assignment, 'id' | 'createdAt'>) => {
    const newAssignment: Assignment = {
      ...assignmentData,
      id: `asg-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setAssignments((prev) => [newAssignment, ...prev]);

    // Also add to calendar
    const eventDate = newAssignment.deadline.split('T')[0];
    addCalendarEvent({
      title: `${newAssignment.title} Due`,
      date: eventDate,
      time: '11:59 PM',
      type: 'assignment',
      subject: newAssignment.subject,
      description: newAssignment.description,
    });

    // Notify students
    sendNotification({
      title: `New Assignment: ${newAssignment.title}`,
      message: `${newAssignment.instructorName} posted a new assignment for ${newAssignment.subject}. Deadline: ${new Date(newAssignment.deadline).toLocaleDateString()}.`,
      senderName: newAssignment.instructorName,
      senderRole: 'Instructor',
      targetRole: 'students',
      type: 'deadline',
    });

    addToast('success', 'Assignment Created', `"${newAssignment.title}" published to student portal.`);
  };

  const updateAssignment = (id: string, updates: Partial<Assignment>) => {
    setAssignments((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
    addToast('success', 'Assignment Updated', 'Assignment details updated successfully.');
  };

  const deleteAssignment = (id: string) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
    addToast('info', 'Assignment Deleted', 'Assignment removed.');
  };

  // Submissions Actions
  const submitAssignment = (assignmentId: string, student: User, fileName: string, comments?: string) => {
    const assignment = assignments.find((a) => a.id === assignmentId);
    if (!assignment) return;

    // Check if already submitted
    const existingIndex = submissions.findIndex(
      (s) => s.assignmentId === assignmentId && s.studentId === student.id
    );

    const newSub: AssignmentSubmission = {
      id: `sub-${Date.now()}`,
      assignmentId,
      studentId: student.id,
      studentName: student.name,
      studentEmail: student.email,
      submissionDate: new Date().toISOString(),
      fileName,
      fileSize: `${(Math.random() * 3 + 1).toFixed(1)} MB`,
      comments,
      totalMarks: assignment.totalMarks,
      status: 'submitted',
    };

    if (existingIndex >= 0) {
      setSubmissions((prev) => {
        const copy = [...prev];
        copy[existingIndex] = newSub;
        return copy;
      });
      addToast('success', 'Submission Replaced', `Your updated file "${fileName}" was successfully uploaded.`);
    } else {
      setSubmissions((prev) => [newSub, ...prev]);
      addToast('success', 'Assignment Submitted', `File "${fileName}" uploaded successfully before the deadline.`);
    }
  };

  const gradeSubmission = (
    submissionId: string,
    marksObtained: number,
    feedback: string,
    rubricScores?: { criterion: string; score: number; maxScore: number }[]
  ) => {
    setSubmissions((prev) =>
      prev.map((sub) => {
        if (sub.id === submissionId) {
          const pct = (marksObtained / sub.totalMarks) * 100;
          let grade = 'F';
          if (pct >= 90) grade = 'A+';
          else if (pct >= 80) grade = 'A';
          else if (pct >= 75) grade = 'B+';
          else if (pct >= 70) grade = 'B';
          else if (pct >= 60) grade = 'C';
          else if (pct >= 50) grade = 'D';

          // Notify student
          sendNotification({
            title: `Assignment Graded`,
            message: `Your submission has been evaluated: ${marksObtained}/${sub.totalMarks} (${grade}). Feedback: "${feedback.slice(0, 80)}..."`,
            senderName: 'Faculty Evaluator',
            senderRole: 'Instructor',
            targetRole: 'individual',
            targetUserId: sub.studentId,
            type: 'grade',
          });

          return {
            ...sub,
            marksObtained,
            grade,
            instructorFeedback: feedback,
            rubricScores,
            status: 'graded',
          };
        }
        return sub;
      })
    );
    addToast('success', 'Grading Saved', 'Grade and student feedback have been recorded.');
  };

  const gradeAssignmentSubmission = (
    submissionId: string,
    marksObtained: number,
    grade: string,
    feedback: string,
    rubricScores?: { criterion: string; score: number; maxScore: number }[]
  ) => {
    setSubmissions((prev) =>
      prev.map((sub) => {
        if (sub.id === submissionId) {
          sendNotification({
            title: `Assignment Graded`,
            message: `Your submission has been evaluated: ${marksObtained}/${sub.totalMarks} (${grade}). Feedback: "${feedback.slice(0, 80)}..."`,
            senderName: 'Faculty Evaluator',
            senderRole: 'Instructor',
            targetRole: 'individual',
            targetUserId: sub.studentId,
            type: 'grade',
          });

          return {
            ...sub,
            marksObtained,
            grade,
            instructorFeedback: feedback,
            rubricScores,
            status: 'graded',
          };
        }
        return sub;
      })
    );
    addToast('success', 'Grading Saved', 'Grade and student feedback have been recorded.');
  };

  // Department Actions
  const addDepartment = (deptData: Omit<Department, 'id'>) => {
    const newDept: Department = {
      ...deptData,
      id: `dept-${Date.now()}`,
    };
    setDepartments((prev) => [...prev, newDept]);
    addToast('success', 'Department Created', `Added ${newDept.name} to academic roster.`);
  };

  const updateDepartment = (id: string, updates: Partial<Department>) => {
    setDepartments((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));
    addToast('success', 'Department Updated', 'Department details saved.');
  };

  const deleteDepartment = (id: string) => {
    setDepartments((prev) => prev.filter((d) => d.id !== id));
    addToast('info', 'Department Deleted', 'Department removed from roster.');
  };

  // Assessment Actions
  const createAssessment = (assessmentData: Omit<Assessment, 'id'>) => {
    const newAssessment: Assessment = {
      ...assessmentData,
      id: `test-${Date.now()}`,
    };
    setAssessments((prev) => [newAssessment, ...prev]);

    if (newAssessment.isPublished) {
      sendNotification({
        title: `New Online Assessment: ${newAssessment.title}`,
        message: `${newAssessment.instructorName} published ${newAssessment.type.toUpperCase()} test (${newAssessment.code}) with ${newAssessment.durationMinutes} minutes duration.`,
        senderName: newAssessment.instructorName,
        senderRole: 'Instructor',
        targetRole: 'students',
        type: 'announcement',
      });
    }

    addToast('success', 'Assessment Created', `"${newAssessment.title}" created successfully.`);
  };

  const updateAssessment = (id: string, updates: Partial<Assessment>) => {
    setAssessments((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
    addToast('success', 'Assessment Updated', 'Changes saved.');
  };

  const deleteAssessment = (id: string) => {
    setAssessments((prev) => prev.filter((a) => a.id !== id));
    addToast('info', 'Assessment Deleted', 'Assessment test removed.');
  };

  const togglePublishAssessment = (id: string) => {
    setAssessments((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          const next = !a.isPublished;
          addToast('info', next ? 'Assessment Published' : 'Assessment Unpublished', `Test is now ${next ? 'live for students' : 'draft only'}.`);
          return { ...a, isPublished: next };
        }
        return a;
      })
    );
  };

  const submitAssessmentAnswers = (
    assessmentId: string,
    student: User,
    answers: { questionId: string; answer: string; marksObtained: number; isCorrect?: boolean }[],
    totalScore: number,
    totalMarks: number,
    grade: string
  ): AssessmentSubmission => {
    const percentage = Math.round((totalScore / totalMarks) * 100);
    const newSub: AssessmentSubmission = {
      id: `tsub-${Date.now()}`,
      assessmentId,
      studentId: student.id,
      studentName: student.name,
      submittedAt: new Date().toISOString(),
      score: totalScore,
      totalMarks,
      percentage,
      grade,
      status: 'evaluated',
      answers,
      instructorFeedback: percentage >= 80 ? 'Outstanding conceptual mastery demonstrated.' : percentage >= 60 ? 'Satisfactory completion. Review missed sections.' : 'Needs revision.',
    };

    setTestSubmissions((prev) => [newSub, ...prev]);

    addToast(
      percentage >= 60 ? 'success' : 'info',
      'Assessment Completed!',
      `You scored ${totalScore}/${totalMarks} (${percentage}%, Grade ${grade}).`
    );

    return newSub;
  };

  // Notification Actions
  const sendNotification = (notificationData: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: NotificationItem = {
      ...notificationData,
      id: `notif-${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    addToast('success', 'Notification Sent', `Broadcasted to ${notificationData.targetRole}.`);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast('info', 'All Caught Up', 'Marked all notifications as read.');
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Calendar
  const addCalendarEvent = (eventData: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = {
      ...eventData,
      id: `cal-${Date.now()}`,
    };
    setCalendarEvents((prev) => [newEvent, ...prev]);
  };

  return (
    <DataContext.Provider
      value={{
        users,
        addUser,
        updateUser,
        deleteUser,
        toggleUserStatus,
        departments,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        logs,
        addAuditLog,
        assignments,
        createAssignment,
        updateAssignment,
        deleteAssignment,
        submissions,
        submitAssignment,
        gradeSubmission,
        gradeAssignmentSubmission,
        assessments,
        createAssessment,
        updateAssessment,
        deleteAssessment,
        togglePublishAssessment,
        testSubmissions,
        submitAssessmentAnswers,
        notifications,
        sendNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        deleteNotification,
        calendarEvents,
        addCalendarEvent,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextType => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
