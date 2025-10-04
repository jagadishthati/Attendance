import { 
  AttendanceRecord, 
  Student, 
  NotificationLog, 
  NotificationResult 
} from '@/types';
import { 
  readJSONFile, 
  appendMultipleToJSONFile, 
  updateJSONFile, 
  generateId 
} from '@/lib/fileSystem';
import { whatsAppService, WhatsAppService } from '@/services/whatsapp';
import { generateAbsentMessage } from '@/services/whatsapp/templates';

/**
 * Send notifications for absent students
 */
export async function sendAttendanceNotifications(
  attendanceRecords: AttendanceRecord[]
): Promise<{ sent: number; failed: number; logs: NotificationLog[] }> {
  const students = await readJSONFile<Student>('students.json');
  const notificationLogs: NotificationLog[] = [];
  let sentCount = 0;
  let failedCount = 0;

  // Filter only absent records
  const absentRecords = attendanceRecords.filter(record => record.status === 'ABSENT');
  
  console.log(`📤 Sending notifications for ${absentRecords.length} absent students...`);

  for (const attendance of absentRecords) {
    const student = students.find(s => s.id === attendance.studentId);
    
    if (!student) {
      console.warn(`⚠️  Student not found for ID: ${attendance.studentId}`);
      continue;
    }

    try {
      // Generate message
      const message = generateAbsentMessage(student, attendance);
      
      // Send notification
      const result = await whatsAppService.sendMessage(
        student.parentWhatsApp,
        message
      );
      
      // Create notification log
      const log: NotificationLog = {
        id: generateId(),
        studentId: student.id,
        studentName: student.name,
        attendanceId: attendance.id,
        phoneNumber: student.parentWhatsApp,
        message,
        status: result.success ? 'SENT' : 'FAILED',
        provider: whatsAppService.getProvider(),
        sentAt: new Date().toISOString(),
        error: result.error || null,
        retryCount: 0
      };
      
      notificationLogs.push(log);
      
      if (result.success) {
        sentCount++;
      } else {
        failedCount++;
      }
      
      // Update attendance record with notification status
      await updateJSONFile<AttendanceRecord>('attendance.json', attendance.id, {
        notificationSent: result.success,
        notificationSentAt: result.success ? new Date().toISOString() : undefined
      });
      
      // Rate limiting delay
      const delay = parseInt(process.env.NOTIFICATION_DELAY || '1000');
      await WhatsAppService.delay(delay);
      
    } catch (error) {
      console.error(`❌ Error sending notification for student ${student.name}:`, error);
      
      // Create failed notification log
      const log: NotificationLog = {
        id: generateId(),
        studentId: student.id,
        studentName: student.name,
        attendanceId: attendance.id,
        phoneNumber: student.parentWhatsApp,
        message: 'Failed to generate message',
        status: 'FAILED',
        provider: whatsAppService.getProvider(),
        sentAt: new Date().toISOString(),
        error: (error as Error).message,
        retryCount: 0
      };
      
      notificationLogs.push(log);
      failedCount++;
    }
  }

  // Save all notification logs
  if (notificationLogs.length > 0) {
    await appendMultipleToJSONFile<NotificationLog>('notification-logs.json', notificationLogs);
  }

  console.log(`✅ Notifications complete: ${sentCount} sent, ${failedCount} failed`);
  
  return {
    sent: sentCount,
    failed: failedCount,
    logs: notificationLogs
  };
}

/**
 * Retry failed notification
 */
export async function retryNotification(logId: string): Promise<NotificationResult> {
  try {
    const logs = await readJSONFile<NotificationLog>('notification-logs.json');
    const log = logs.find(l => l.id === logId);
    
    if (!log) {
      throw new Error('Notification log not found');
    }
    
    if (log.status === 'SENT') {
      throw new Error('Notification already sent successfully');
    }
    
    const maxRetries = parseInt(process.env.MAX_RETRY_ATTEMPTS || '3');
    if (log.retryCount >= maxRetries) {
      throw new Error('Maximum retry attempts exceeded');
    }
    
    // Attempt to send again
    const result = await whatsAppService.sendMessage(log.phoneNumber, log.message);
    
    // Update log
    await updateJSONFile<NotificationLog>('notification-logs.json', log.id, {
      status: result.success ? 'SENT' : 'FAILED',
      sentAt: new Date().toISOString(),
      error: result.error || null,
      retryCount: log.retryCount + 1
    });
    
    // Update attendance record if successful
    if (result.success) {
      await updateJSONFile<AttendanceRecord>('attendance.json', log.attendanceId, {
        notificationSent: true,
        notificationSentAt: new Date().toISOString()
      });
    }
    
    return result;
    
  } catch (error) {
    console.error('Error retrying notification:', error);
    return {
      success: false,
      error: (error as Error).message
    };
  }
}

/**
 * Get notification statistics
 */
export async function getNotificationStats(dateRange?: { from: string; to: string }) {
  try {
    let logs = await readJSONFile<NotificationLog>('notification-logs.json');
    
    // Filter by date range if provided
    if (dateRange) {
      const fromDate = new Date(dateRange.from);
      const toDate = new Date(dateRange.to);
      
      logs = logs.filter(log => {
        const logDate = new Date(log.sentAt);
        return logDate >= fromDate && logDate <= toDate;
      });
    }
    
    const total = logs.length;
    const sent = logs.filter(log => log.status === 'SENT').length;
    const failed = logs.filter(log => log.status === 'FAILED').length;
    const pending = logs.filter(log => log.status === 'PENDING').length;
    
    const successRate = total > 0 ? (sent / total) * 100 : 0;
    
    return {
      total,
      sent,
      failed,
      pending,
      successRate: Math.round(successRate * 100) / 100
    };
    
  } catch (error) {
    console.error('Error getting notification stats:', error);
    return {
      total: 0,
      sent: 0,
      failed: 0,
      pending: 0,
      successRate: 0
    };
  }
}