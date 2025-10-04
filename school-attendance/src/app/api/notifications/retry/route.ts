import { NextResponse } from 'next/server';
import { retryNotification } from '@/lib/notifications';

export async function POST(request: Request) {
  try {
    const { logId } = await request.json();
    
    if (!logId) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Notification log ID is required' 
        },
        { status: 400 }
      );
    }
    
    const result = await retryNotification(logId);
    
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: 'Notification retried successfully'
      });
    } else {
      return NextResponse.json(
        { 
          success: false, 
          error: result.error || 'Failed to retry notification' 
        },
        { status: 400 }
      );
    }
    
  } catch (error) {
    console.error('Error retrying notification:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to retry notification' 
      },
      { status: 500 }
    );
  }
}