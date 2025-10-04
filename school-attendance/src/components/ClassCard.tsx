import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ClassWithStats } from '@/types';
import { Users, Calendar, CheckCircle, XCircle } from 'lucide-react';

interface ClassCardProps {
  classData: ClassWithStats;
  onClick: () => void;
}

export function ClassCard({ classData, onClick }: ClassCardProps) {
  const attendanceRate = classData.studentCount > 0 
    ? ((classData.presentToday / classData.studentCount) * 100).toFixed(1)
    : '0';
    
  const hasAttendanceToday = classData.presentToday + classData.absentToday > 0;
  
  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-[1.02] sm:hover:scale-105 border-l-4 border-l-blue-500"
      onClick={onClick}
    >
      <CardHeader className="pb-2 sm:pb-3 px-4 sm:px-6 pt-4 sm:pt-6">
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-base sm:text-lg font-semibold text-gray-900">
            {classData.name}
          </CardTitle>
          <Badge variant={hasAttendanceToday ? "default" : "secondary"} className="text-xs shrink-0">
            {hasAttendanceToday ? "Marked" : "Pending"}
          </Badge>
        </div>
        <p className="text-xs sm:text-sm text-gray-600">
          Grade {classData.grade} • Section {classData.section}
        </p>
      </CardHeader>
      
      <CardContent className="space-y-3 sm:space-y-4 px-4 sm:px-6 pb-4 sm:pb-6">
        {/* Student Count */}
        <div className="flex items-center gap-2">
          <Users className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500 shrink-0" />
          <span className="text-xs sm:text-sm text-gray-700">
            {classData.studentCount} Students
          </span>
        </div>
        
        {/* Last Attendance Date */}
        {classData.lastAttendanceDate && (
          <div className="flex items-center gap-2">
            <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500 shrink-0" />
            <span className="text-xs sm:text-sm text-gray-700">
              Last: {new Date(classData.lastAttendanceDate).toLocaleDateString()}
            </span>
          </div>
        )}
        
        {/* Today's Attendance Stats */}
        {hasAttendanceToday ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" />
                <span className="text-xs sm:text-sm text-gray-700">Present</span>
              </div>
              <span className="text-xs sm:text-sm font-medium text-green-600">
                {classData.presentToday}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <XCircle className="h-3 w-3 sm:h-4 sm:w-4 text-red-500" />
                <span className="text-xs sm:text-sm text-gray-700">Absent</span>
              </div>
              <span className="text-xs sm:text-sm font-medium text-red-600">
                {classData.absentToday}
              </span>
            </div>
            
            <div className="pt-2 border-t">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs sm:text-sm text-gray-700">Attendance Rate</span>
                <span className="text-xs sm:text-sm font-medium text-blue-600">
                  {attendanceRate}%
                </span>
              </div>
              
              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
                <div 
                  className="bg-blue-500 h-1.5 sm:h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${attendanceRate}%` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-3 sm:py-4">
            <p className="text-xs sm:text-sm text-gray-500">No attendance marked today</p>
            <p className="text-xs text-gray-400 mt-1">Click to mark attendance</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}