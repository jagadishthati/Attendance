import { NextResponse } from 'next/server';
import { readJSONFile } from '@/lib/fileSystem';
import { Student, AttendanceRecord } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: classId } = await params;
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    
    // Get students for this class
    const allStudents = await readJSONFile<Student>('students.json');
    const students = allStudents.filter(student => student.classId === classId);
    
    if (students.length === 0) {
      return NextResponse.json({
        success: true,
        data: [],
        message: 'No students found for this class'
      });
    }
    
    // Get attendance for the specified date
    const attendanceRecords = await readJSONFile<AttendanceRecord>('attendance.json');
    const dateAttendance = attendanceRecords.filter(
      record => record.classId === classId && record.date === date
    );
    
    // Combine student data with attendance status
    const studentsWithAttendance = students.map(student => {
      const attendanceRecord = dateAttendance.find(
        record => record.studentId === student.id
      );
      
      return {
        ...student,
        attendanceStatus: attendanceRecord?.status || null,
        attendanceId: attendanceRecord?.id || null,
        notificationSent: attendanceRecord?.notificationSent || false,
        notificationSentAt: attendanceRecord?.notificationSentAt || null
      };
    });
    
    // Sort by roll number
    studentsWithAttendance.sort((a, b) => a.rollNumber.localeCompare(b.rollNumber));
    
    return NextResponse.json({
      success: true,
      data: studentsWithAttendance,
      meta: {
        classId,
        date,
        totalStudents: students.length,
        presentCount: dateAttendance.filter(r => r.status === 'PRESENT').length,
        absentCount: dateAttendance.filter(r => r.status === 'ABSENT').length,
        notMarkedCount: students.length - dateAttendance.length
      }
    });
    
  } catch (error) {
    console.error('Error fetching students:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch students' 
      },
      { status: 500 }
    );
  }
}