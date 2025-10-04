import { NextResponse } from 'next/server';
import { 
  readJSONFile, 
  appendMultipleToJSONFile, 
  generateId 
} from '@/lib/fileSystem';
import { AttendanceRecord, AttendanceSubmission } from '@/types';
import { AttendanceSubmissionSchema } from '@/schemas/validation';
import { sendAttendanceNotifications } from '@/lib/notifications';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');
    const date = searchParams.get('date');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    let attendance = await readJSONFile<AttendanceRecord>('attendance.json');
    
    // Apply filters
    if (classId) {
      attendance = attendance.filter(record => record.classId === classId);
    }
    
    if (date) {
      attendance = attendance.filter(record => record.date === date);
    }
    
    if (startDate && endDate) {
      attendance = attendance.filter(record => {
        return record.date >= startDate && record.date <= endDate;
      });
    }
    
    // Sort by date (most recent first)
    attendance.sort((a, b) => new Date(b.markedAt).getTime() - new Date(a.markedAt).getTime());
    
    return NextResponse.json({
      success: true,
      data: attendance
    });
    
  } catch (error) {
    console.error('Error fetching attendance:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch attendance records' 
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate request body
    const validatedData = AttendanceSubmissionSchema.parse(body.attendance);
    
    // Create attendance records
    const attendanceRecords: AttendanceRecord[] = validatedData.map((submission: AttendanceSubmission) => ({
      id: generateId(),
      studentId: submission.studentId,
      studentName: submission.studentName,
      classId: submission.classId,
      date: submission.date,
      status: submission.status,
      markedBy: body.markedBy || 'system',
      markedAt: new Date().toISOString(),
      notificationSent: false
    }));
    
    // Save attendance records
    await appendMultipleToJSONFile<AttendanceRecord>('attendance.json', attendanceRecords);
    
    // Send notifications for absent students (async, don't wait)
    const absentRecords = attendanceRecords.filter(record => record.status === 'ABSENT');
    
    let notificationResult = {
      sent: 0,
      failed: 0,
      total: absentRecords.length
    };
    
    if (absentRecords.length > 0) {
      try {
        // Send notifications in background
        const result = await sendAttendanceNotifications(absentRecords);
        notificationResult = {
          sent: result.sent,
          failed: result.failed,
          total: absentRecords.length
        };
      } catch (notificationError) {
        console.error('Notification error:', notificationError);
        // Don't fail the attendance submission if notifications fail
      }
    }
    
    return NextResponse.json({
      success: true,
      message: `Attendance submitted successfully. ${attendanceRecords.length} records saved.`,
      data: {
        attendanceRecords: attendanceRecords.length,
        notifications: notificationResult
      }
    });
    
  } catch (error) {
    console.error('Error submitting attendance:', error);
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid attendance data',
          details: error.message
        },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to submit attendance' 
      },
      { status: 500 }
    );
  }
}