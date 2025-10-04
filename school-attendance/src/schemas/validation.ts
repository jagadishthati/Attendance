import { z } from 'zod';

// Class schema
export const ClassSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  grade: z.string().min(1),
  section: z.string().min(1),
  studentCount: z.number().min(0),
  createdAt: z.string()
});

// Student schema
export const StudentSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(2),
  rollNumber: z.string().min(1),
  classId: z.string().min(1),
  email: z.string().email().optional(),
  parentName: z.string().min(2),
  parentPhone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number format'),
  parentWhatsApp: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid WhatsApp number format'),
  profileImage: z.string().optional(),
  createdAt: z.string()
});

// Attendance schema
export const AttendanceSchema = z.object({
  studentId: z.string().min(1),
  studentName: z.string().min(1),
  classId: z.string().min(1),
  date: z.string().min(1),
  status: z.enum(['PRESENT', 'ABSENT'])
});

// Attendance submission array
export const AttendanceSubmissionSchema = z.array(AttendanceSchema);

// Notification log schema
export const NotificationLogSchema = z.object({
  id: z.string().min(1),
  studentId: z.string().min(1),
  studentName: z.string().min(1),
  attendanceId: z.string().min(1),
  phoneNumber: z.string().regex(/^\+?[1-9]\d{1,14}$/),
  message: z.string().min(1),
  status: z.enum(['SENT', 'FAILED', 'PENDING']),
  provider: z.enum(['CONSOLE', 'MOCK', 'TWILIO']),
  sentAt: z.string(),
  error: z.string().nullable().optional(),
  retryCount: z.number().min(0)
});

// API request schemas
export const CreateStudentSchema = StudentSchema.omit({ id: true, createdAt: true });
export const UpdateStudentSchema = StudentSchema.partial().omit({ id: true, createdAt: true });

export const CreateClassSchema = ClassSchema.omit({ id: true, createdAt: true });
export const UpdateClassSchema = ClassSchema.partial().omit({ id: true, createdAt: true });