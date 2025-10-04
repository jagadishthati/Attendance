import { NextResponse } from 'next/server';
import { readJSONFile } from '@/lib/fileSystem';
import { Class, Student, AttendanceRecord, ClassWithStats } from '@/types';

export async function GET() {
  try {
    const classes = await readJSONFile<Class>('classes.json');
    const students = await readJSONFile<Student>('students.json');
    const attendanceRecords = await readJSONFile<AttendanceRecord>('attendance.json');
    
    const today = new Date().toISOString().split('T')[0];
    
    // Enhance classes with statistics
    const classesWithStats: ClassWithStats[] = classes.map(cls => {
      // Get students for this class
      const classStudents = students.filter(student => student.classId === cls.id);
      
      // Get today's attendance for this class
      const todayAttendance = attendanceRecords.filter(
        record => record.classId === cls.id && record.date === today
      );
      
      // Calculate present/absent counts
      const presentToday = todayAttendance.filter(record => record.status === 'PRESENT').length;
      const absentToday = todayAttendance.filter(record => record.status === 'ABSENT').length;
      
      // Find last attendance date
      const classAttendance = attendanceRecords
        .filter(record => record.classId === cls.id)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      const lastAttendanceDate = classAttendance.length > 0 ? classAttendance[0].date : undefined;
      
      return {
        ...cls,
        studentCount: classStudents.length, // Update with actual count
        presentToday,
        absentToday,
        lastAttendanceDate
      };
    });
    
    return NextResponse.json({
      success: true,
      data: classesWithStats
    });
    
  } catch (error) {
    console.error('Error fetching classes:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch classes' 
      },
      { status: 500 }
    );
  }
}