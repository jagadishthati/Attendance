export interface Class {
  id: string;
  name: string;
  grade: string;
  section: string;
  studentCount: number;
  createdAt: string;
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  classId: string;
  email?: string;
  parentName: string;
  parentPhone: string;
  parentWhatsApp: string;
  profileImage?: string;
  createdAt: string;
}

export type AttendanceStatus = 'PRESENT' | 'ABSENT';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  date: string;
  status: AttendanceStatus;
  markedBy?: string;
  markedAt: string;
  notificationSent: boolean;
  notificationSentAt?: string;
}

export type NotificationStatus = 'SENT' | 'FAILED' | 'PENDING';
export type NotificationProvider = 'CONSOLE' | 'MOCK' | 'TWILIO';

export interface NotificationLog {
  id: string;
  studentId: string;
  studentName: string;
  attendanceId: string;
  phoneNumber: string;
  message: string;
  status: NotificationStatus;
  provider: NotificationProvider;
  sentAt: string;
  error?: string | null;
  retryCount: number;
}

export interface AttendanceSubmission {
  studentId: string;
  studentName: string;
  classId: string;
  status: AttendanceStatus;
  date: string;
}

export interface NotificationResult {
  success: boolean;
  error?: string;
  messageId?: string;
}

export interface ClassWithStats extends Class {
  presentToday: number;
  absentToday: number;
  lastAttendanceDate?: string;
}