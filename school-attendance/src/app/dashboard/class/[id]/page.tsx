'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StudentAttendanceRow } from '@/components/StudentAttendanceRow';
import { AttendanceStatus, AttendanceSubmission } from '@/types';
import { 
  ArrowLeft, 
  Search, 
  Save, 
  Users, 
  Calendar,
  CheckCircle,
  XCircle,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';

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

interface ClassData {
  classId: string;
  date: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  notMarkedCount: number;
}

export default function ClassAttendancePage() {
  const router = useRouter();
  const params = useParams();
  const classId = params.id as string;
  
  const [students, setStudents] = useState<StudentWithAttendance[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<StudentWithAttendance[]>([]);
  const [classData, setClassData] = useState<ClassData | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceChanges, setAttendanceChanges] = useState<Map<string, AttendanceStatus>>(new Map());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (classId) {
      fetchStudents();
    }
  }, [classId, selectedDate]);

  useEffect(() => {
    // Filter students based on search query
    if (searchQuery.trim() === '') {
      setFilteredStudents(students);
    } else {
      const filtered = students.filter(student =>
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredStudents(filtered);
    }
  }, [searchQuery, students]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/classes/${classId}/students?date=${selectedDate}`);
      const result = await response.json();

      if (result.success) {
        setStudents(result.data);
        setFilteredStudents(result.data);
        setClassData(result.meta);
        setAttendanceChanges(new Map());
      } else {
        toast.error('Failed to fetch students');
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Error loading students');
    } finally {
      setLoading(false);
    }
  };

  const handleAttendanceChange = (studentId: string, status: AttendanceStatus) => {
    const newChanges = new Map(attendanceChanges);
    newChanges.set(studentId, status);
    setAttendanceChanges(newChanges);
  };

  const handleBulkAction = (status: AttendanceStatus) => {
    const newChanges = new Map<string, AttendanceStatus>();
    students.forEach(student => {
      newChanges.set(student.id, status);
    });
    setAttendanceChanges(newChanges);
    
    toast.success(`All students marked as ${status.toLowerCase()}`);
  };

  const submitAttendance = async () => {
    if (attendanceChanges.size === 0) {
      toast.error('No attendance changes to submit');
      return;
    }

    try {
      setSubmitting(true);
      
      // Prepare attendance submissions
      const submissions: AttendanceSubmission[] = [];
      
      attendanceChanges.forEach((status, studentId) => {
        const student = students.find(s => s.id === studentId);
        if (student) {
          submissions.push({
            studentId,
            studentName: student.name,
            classId,
            status,
            date: selectedDate
          });
        }
      });

      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          attendance: submissions,
          markedBy: 'teacher' // This would come from auth in real app
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast.success(result.message);
        
        // Show notification summary if there were absent students
        if (result.data.notifications.total > 0) {
          toast.info(
            `Notifications: ${result.data.notifications.sent} sent, ${result.data.notifications.failed} failed`
          );
        }
        
        // Refresh the data
        await fetchStudents();
      } else {
        toast.error(result.error || 'Failed to submit attendance');
      }
    } catch (error) {
      console.error('Error submitting attendance:', error);
      toast.error('Error submitting attendance');
    } finally {
      setSubmitting(false);
    }
  };

  const getDisplayStatus = (studentId: string): AttendanceStatus | null => {
    if (attendanceChanges.has(studentId)) {
      return attendanceChanges.get(studentId)!;
    }
    const student = students.find(s => s.id === studentId);
    return student?.attendanceStatus || null;
  };

  // Calculate current stats including pending changes
  const getCurrentStats = () => {
    let present = 0;
    let absent = 0;
    
    students.forEach(student => {
      const status = getDisplayStatus(student.id);
      if (status === 'PRESENT') present++;
      if (status === 'ABSENT') absent++;
    });
    
    return { present, absent, total: students.length };
  };

  const currentStats = getCurrentStats();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/dashboard')}
                className="gap-2 self-start"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Dashboard</span>
                <span className="sm:hidden">Back</span>
              </Button>
              
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                  Class Attendance
                </h1>
                <p className="text-sm sm:text-base text-gray-600">Mark attendance for your class</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full sm:w-40"
              />
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-blue-50 p-3 sm:p-4 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                <span className="text-xs sm:text-sm font-medium text-blue-800">Total Students</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-blue-900 mt-1">{currentStats.total}</p>
            </div>
            
            <div className="bg-green-50 p-3 sm:p-4 rounded-lg border border-green-200">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                <span className="text-xs sm:text-sm font-medium text-green-800">Present</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-green-900 mt-1">{currentStats.present}</p>
            </div>
            
            <div className="bg-red-50 p-3 sm:p-4 rounded-lg border border-red-200">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 sm:h-5 sm:w-5 text-red-600" />
                <span className="text-xs sm:text-sm font-medium text-red-800">Absent</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-red-900 mt-1">{currentStats.absent}</p>
            </div>
            
            <div className="bg-orange-50 p-3 sm:p-4 rounded-lg border border-orange-200">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600" />
                <span className="text-xs sm:text-sm font-medium text-orange-800">Changes</span>
              </div>
              <p className="text-xl sm:text-2xl font-bold text-orange-900 mt-1">{attendanceChanges.size}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6">
          <div className="relative flex-1 max-w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search students by name or roll number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 text-sm"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => handleBulkAction('PRESENT')}
              className="gap-2 text-sm w-full sm:w-auto"
              size="sm"
            >
              <CheckCircle className="h-4 w-4" />
              Mark All Present
            </Button>
            
            <Button
              variant="outline"
              onClick={() => handleBulkAction('ABSENT')}
              className="gap-2 text-sm w-full sm:w-auto"
              size="sm"
            >
              <XCircle className="h-4 w-4" />
              Mark All Absent
            </Button>
          </div>
        </div>

        {/* Students List */}
        <div className="space-y-2 sm:space-y-3 mb-8">
          {filteredStudents.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchQuery ? 'No students found' : 'No students in this class'}
              </h3>
              <p className="text-gray-600">
                {searchQuery 
                  ? 'Try adjusting your search terms' 
                  : 'Add some students to get started'
                }
              </p>
            </div>
          ) : (
            filteredStudents.map((student) => (
              <StudentAttendanceRow
                key={student.id}
                student={{
                  ...student,
                  attendanceStatus: getDisplayStatus(student.id)
                }}
                onAttendanceChange={handleAttendanceChange}
                disabled={submitting}
              />
            ))
          )}
        </div>

        {/* Submit Button */}
        {attendanceChanges.size > 0 && (
          <div className="sticky bottom-4 sm:bottom-6 flex justify-center px-4 sm:px-0">
            <Button
              onClick={submitAttendance}
              disabled={submitting}
              size="lg"
              className="gap-2 shadow-lg w-full sm:w-auto text-sm sm:text-base"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">
                {submitting 
                  ? 'Submitting Attendance...' 
                  : `Submit Attendance (${attendanceChanges.size} changes)`
                }
              </span>
              <span className="sm:hidden">
                {submitting 
                  ? 'Submitting...' 
                  : `Submit (${attendanceChanges.size})`
                }
              </span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}