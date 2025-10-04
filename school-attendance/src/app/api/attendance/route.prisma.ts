import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { whatsappService } from '@/services/whatsapp';
import { createAbsenceNotification } from '@/services/whatsapp/templates';

interface AttendanceItem {
  studentId: string;
  status: 'PRESENT' | 'ABSENT';
}

interface AttendanceRequest {
  classId: string;
  date: string;
  attendance: AttendanceItem[];
  markedBy: string;
}

// POST submit attendance for a class
export async function POST(request: Request) {
  try {
    const body: AttendanceRequest = await request.json();
    const { classId, date, attendance, markedBy } = body;

    // Parse date
    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    // Get or create default user for markedBy
    let teacher = await prisma.user.findFirst({
      where: { role: 'TEACHER' },
    });

    if (!teacher) {
      teacher = await prisma.user.create({
        data: {
          email: 'teacher@school.com',
          name: 'Default Teacher',
          password: 'temp',
          role: 'TEACHER',
        },
      });
    }

    const teacherId = markedBy || teacher.id;

    let notificationsSent = 0;
    let notificationsFailed = 0;

    // Process each attendance record
    for (const item of attendance) {
      // Upsert attendance record
      const attendanceRecord = await prisma.attendance.upsert({
        where: {
          studentId_date: {
            studentId: item.studentId,
            date: attendanceDate,
          },
        },
        update: {
          status: item.status,
          markedAt: new Date(),
          markedBy: teacherId,
        },
        create: {
          studentId: item.studentId,
          classId,
          date: attendanceDate,
          status: item.status,
          markedBy: teacherId,
        },
        include: {
          student: {
            include: {
              class: true,
            },
          },
        },
      });

      // Send notification if absent
      if (item.status === 'ABSENT') {
        const student = attendanceRecord.student;
        const message = createAbsenceNotification(
          student.name,
          student.class.name,
          attendanceDate.toLocaleDateString()
        );

        try {
          const result = await whatsappService.sendMessage(
            student.parentWhatsApp,
            message
          );

          // Create notification log
          await prisma.notificationLog.create({
            data: {
              studentId: student.id,
              attendanceId: attendanceRecord.id,
              phoneNumber: student.parentWhatsApp,
              message,
              status: result.success ? 'SENT' : 'FAILED',
              provider: 'MOCK', // Update based on your env
              sentAt: result.success ? new Date() : null,
              error: result.error || null,
            },
          });

          // Update attendance with notification status
          await prisma.attendance.update({
            where: { id: attendanceRecord.id },
            data: {
              notificationSent: result.success,
              notificationSentAt: result.success ? new Date() : null,
            },
          });

          if (result.success) {
            notificationsSent++;
          } else {
            notificationsFailed++;
          }
        } catch (error) {
          console.error('Error sending notification:', error);
          notificationsFailed++;

          // Log failed notification
          await prisma.notificationLog.create({
            data: {
              studentId: student.id,
              attendanceId: attendanceRecord.id,
              phoneNumber: student.parentWhatsApp,
              message,
              status: 'FAILED',
              provider: 'MOCK',
              error: error instanceof Error ? error.message : 'Unknown error',
            },
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Attendance submitted successfully',
      notificationsSent,
      notificationsFailed,
    });
  } catch (error) {
    console.error('Error submitting attendance:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to submit attendance',
      },
      { status: 500 }
    );
  }
}
