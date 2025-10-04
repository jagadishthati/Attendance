import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { NotificationBadge } from './NotificationBadge';
import { AttendanceStatus } from '@/types';
import { Phone, User } from 'lucide-react';

interface StudentWithAttendance {
  id: string;
  name: string;
  rollNumber: string;
  parentName: string;
  parentWhatsApp: string;
  attendanceStatus: AttendanceStatus | null;
  notificationSent: boolean;
  notificationSentAt: string | null;
}

interface StudentAttendanceRowProps {
  student: StudentWithAttendance;
  onAttendanceChange: (studentId: string, status: AttendanceStatus) => void;
  disabled?: boolean;
}

export function StudentAttendanceRow({ 
  student, 
  onAttendanceChange, 
  disabled = false 
}: StudentAttendanceRowProps) {
  const [selectedStatus, setSelectedStatus] = useState<AttendanceStatus | null>(
    student.attendanceStatus
  );

  const handleStatusChange = (status: AttendanceStatus) => {
    setSelectedStatus(status);
    onAttendanceChange(student.id, status);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 border rounded-lg bg-white hover:bg-gray-50 transition-colors gap-3">
      {/* Student Info */}
      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-gray-900 text-sm sm:text-base truncate">{student.name}</h4>
            <p className="text-xs sm:text-sm text-gray-600">Roll No: {student.rollNumber}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 ml-0 sm:ml-[52px]">
          <Phone className="h-3 w-3 text-gray-400 flex-shrink-0" />
          <span className="text-xs text-gray-600 truncate">{student.parentName}</span>
          <span className="text-xs text-gray-500 hidden sm:inline">({student.parentWhatsApp})</span>
        </div>
      </div>
      
      {/* Attendance Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex items-center justify-center gap-3 sm:gap-2">
          <label className="flex items-center space-x-2 cursor-pointer flex-1 sm:flex-initial justify-center sm:justify-start">
            <input
              type="radio"
              name={`attendance-${student.id}`}
              value="PRESENT"
              checked={selectedStatus === 'PRESENT'}
              onChange={() => handleStatusChange('PRESENT')}
              disabled={disabled}
              className="w-4 h-4 text-green-600 focus:ring-green-500"
            />
            <span className="text-xs sm:text-sm font-medium text-green-700 whitespace-nowrap">Present</span>
          </label>
          
          <label className="flex items-center space-x-2 cursor-pointer flex-1 sm:flex-initial justify-center sm:justify-start">
            <input
              type="radio"
              name={`attendance-${student.id}`}
              value="ABSENT"
              checked={selectedStatus === 'ABSENT'}
              onChange={() => handleStatusChange('ABSENT')}
              disabled={disabled}
              className="w-4 h-4 text-red-600 focus:ring-red-500"
            />
            <span className="text-xs sm:text-sm font-medium text-red-700 whitespace-nowrap">Absent</span>
          </label>
        </div>
        
        {/* Notification Status */}
        <div className="flex items-center justify-center sm:justify-start sm:ml-4">
          <NotificationBadge 
            sent={student.notificationSent}
            status={null}
          />
          {student.notificationSentAt && (
            <p className="text-xs text-gray-500 ml-2">
              {new Date(student.notificationSentAt).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}