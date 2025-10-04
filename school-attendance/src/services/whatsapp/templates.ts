import { Student, AttendanceRecord } from '@/types';

/**
 * Generate WhatsApp message for absent student
 */
export function generateAbsentMessage(
  student: Student, 
  attendance: AttendanceRecord,
  schoolName = 'Demo School'
): string {
  const date = new Date(attendance.date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  
  const time = new Date(attendance.markedAt).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  return `Dear ${student.parentName},

This is to inform you that ${student.name} (Roll No: ${student.rollNumber}) was marked ABSENT today on ${date}.

If this is unexpected, please contact the school immediately.

Regards,
${schoolName}
Time: ${time}`;
}

/**
 * Generate reminder message for multiple absences
 */
export function generateReminderMessage(
  student: Student,
  absentDays: number,
  schoolName = 'Demo School'
): string {
  return `Dear ${student.parentName},

This is a reminder that ${student.name} (Roll No: ${student.rollNumber}) has been absent for ${absentDays} days.

Please ensure regular attendance for better academic performance.

Contact the school if there are any concerns.

Regards,
${schoolName}`;
}

/**
 * Generate bulk notification message
 */
export function generateBulkMessage(
  studentNames: string[],
  date: string,
  schoolName = 'Demo School'
): string {
  const formattedDate = new Date(date).toLocaleDateString('en-IN');
  
  if (studentNames.length === 1) {
    return `Dear Parent, ${studentNames[0]} was marked absent on ${formattedDate}. - ${schoolName}`;
  }
  
  return `Dear Parent, The following students were marked absent on ${formattedDate}: ${studentNames.join(', ')}. - ${schoolName}`;
}