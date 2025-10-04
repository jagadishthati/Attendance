import { NotificationResult } from '@/types';

/**
 * Console WhatsApp service for development
 * Logs messages to console without actual sending
 */
export class ConsoleWhatsAppService {
  async sendMessage(phoneNumber: string, message: string): Promise<NotificationResult> {
    const messageId = `console_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log('🔔 =============== WhatsApp Message ===============');
    console.log(`📱 To: ${phoneNumber}`);
    console.log(`📄 Message:`);
    console.log(message);
    console.log(`🆔 Message ID: ${messageId}`);
    console.log(`⏰ Timestamp: ${new Date().toLocaleString()}`);
    console.log('================================================');
    
    // Small delay to simulate network
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      success: true,
      messageId
    };
  }
}

// Export singleton instance
export const consoleWhatsAppService = new ConsoleWhatsAppService();