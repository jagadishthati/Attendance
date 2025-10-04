import { NextResponse } from 'next/server';
import { readJSONFile } from '@/lib/fileSystem';
import { NotificationLog } from '@/types';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const studentId = searchParams.get('studentId');
    const classId = searchParams.get('classId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    let logs = await readJSONFile<NotificationLog>('notification-logs.json');
    
    // Apply filters
    if (status) {
      logs = logs.filter(log => log.status === status);
    }
    
    if (studentId) {
      logs = logs.filter(log => log.studentId === studentId);
    }
    
    if (startDate && endDate) {
      logs = logs.filter(log => {
        const logDate = log.sentAt.split('T')[0];
        return logDate >= startDate && logDate <= endDate;
      });
    }
    
    // If classId filter is needed, we'd need to join with attendance records
    // For now, we'll skip this complex filter
    
    // Sort by sent date (most recent first)
    logs.sort((a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime());
    
    // Apply pagination
    const total = logs.length;
    const paginatedLogs = logs.slice(offset, offset + limit);
    
    return NextResponse.json({
      success: true,
      data: paginatedLogs,
      meta: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    });
    
  } catch (error) {
    console.error('Error fetching notification logs:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch notification logs' 
      },
      { status: 500 }
    );
  }
}