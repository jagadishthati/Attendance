import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';

// Get student with all relations
export async function getStudentById(id: string) {
  return prisma.student.findUnique({
    where: { id },
    include: {
      class: true,
      attendance: {
        orderBy: { date: 'desc' },
        take: 30, // Last 30 days
      },
      notificationLogs: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });
}

// Get students with attendance stats
export async function getStudentsWithStats(classId?: string) {
  const where: Prisma.StudentWhereInput = classId 
    ? { classId, isActive: true }
    : { isActive: true };

  return prisma.student.findMany({
    where,
    include: {
      class: true,
      _count: {
        select: {
          attendance: {
            where: { status: 'PRESENT' },
          },
        },
      },
    },
    orderBy: { rollNumber: 'asc' },
  });
}

// Get students by class with attendance for specific date
export async function getStudentsWithAttendance(classId: string, date: Date) {
  const students = await prisma.student.findMany({
    where: { classId, isActive: true },
    include: {
      class: true,
      attendance: {
        where: { date },
      },
    },
    orderBy: { rollNumber: 'asc' },
  });

  return students.map(student => ({
    ...student,
    attendanceStatus: student.attendance[0]?.status || null,
    notificationSent: student.attendance[0]?.notificationSent || false,
    notificationSentAt: student.attendance[0]?.notificationSentAt || null,
  }));
}

// Calculate attendance percentage for a student
export async function getAttendancePercentage(studentId: string) {
  const [total, present] = await Promise.all([
    prisma.attendance.count({
      where: { studentId },
    }),
    prisma.attendance.count({
      where: { studentId, status: 'PRESENT' },
    }),
  ]);

  return total > 0 ? (present / total) * 100 : 0;
}

// Get attendance statistics for date range
export async function getAttendanceStats(
  studentId: string, 
  startDate?: Date, 
  endDate?: Date
) {
  const where: Prisma.AttendanceWhereInput = {
    studentId,
    ...(startDate && endDate ? {
      date: {
        gte: startDate,
        lte: endDate,
      },
    } : {}),
  };

  const [total, present, absent] = await Promise.all([
    prisma.attendance.count({ where }),
    prisma.attendance.count({ where: { ...where, status: 'PRESENT' } }),
    prisma.attendance.count({ where: { ...where, status: 'ABSENT' } }),
  ]);

  return {
    total,
    present,
    absent,
    percentage: total > 0 ? (present / total) * 100 : 0,
  };
}
