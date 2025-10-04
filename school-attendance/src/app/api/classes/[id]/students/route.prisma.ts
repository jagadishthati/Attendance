import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET students for a specific class with attendance for a date
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: classId } = await context.params;
    const { searchParams } = new URL(request.url);
    const dateParam = searchParams.get('date');
    
    // Parse date or use today
    const date = dateParam ? new Date(dateParam) : new Date();
    date.setHours(0, 0, 0, 0);

    // Get all active students in this class
    const students = await prisma.student.findMany({
      where: {
        classId,
        isActive: true,
      },
      include: {
        class: true,
        attendance: {
          where: { date },
        },
      },
      orderBy: { rollNumber: 'asc' },
    });

    // Transform to match existing API format
    const studentsWithAttendance = students.map((student) => {
      const attendanceRecord = student.attendance[0];
      return {
        id: student.id,
        name: student.name,
        rollNumber: student.rollNumber,
        parentName: student.parentName,
        parentWhatsApp: student.parentWhatsApp,
        attendanceStatus: attendanceRecord?.status || null,
        notificationSent: attendanceRecord?.notificationSent || false,
        notificationSentAt: attendanceRecord?.notificationSentAt || null,
      };
    });

    // Calculate stats
    const totalStudents = students.length;
    const presentCount = students.filter(
      (s) => s.attendance[0]?.status === 'PRESENT'
    ).length;
    const absentCount = students.filter(
      (s) => s.attendance[0]?.status === 'ABSENT'
    ).length;
    const notMarkedCount = totalStudents - presentCount - absentCount;

    return NextResponse.json({
      success: true,
      data: studentsWithAttendance,
      meta: {
        classId,
        date: date.toISOString().split('T')[0],
        totalStudents,
        presentCount,
        absentCount,
        notMarkedCount,
      },
    });
  } catch (error) {
    console.error('Error fetching students for class:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch students',
      },
      { status: 500 }
    );
  }
}
