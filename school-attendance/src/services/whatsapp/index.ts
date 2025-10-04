import { NotificationResult, NotificationProvider } from '@/types';
import { mockWhatsAppService } from './mock';
import { consoleWhatsAppService } from './console';

/**
 * WhatsApp service factory
 * Returns appropriate service based on environment configuration
 */
export class WhatsAppService {
  private provider: NotificationProvider;
  
  constructor() {
    this.provider = (process.env.NOTIFICATION_MODE as NotificationProvider) || 'CONSOLE';
  }

  async sendMessage(phoneNumber: string, message: string): Promise<NotificationResult> {
    try {
      switch (this.provider) {
        case 'MOCK':
          return await mockWhatsAppService.sendMessage(phoneNumber, message);
        
        case 'CONSOLE':
          return await consoleWhatsAppService.sendMessage(phoneNumber, message);
        
        case 'TWILIO':
          // TODO: Implement Twilio integration
          throw new Error('Twilio integration not implemented yet');
        
        default:
          return await consoleWhatsAppService.sendMessage(phoneNumber, message);
      }
    } catch (error) {
      console.error(`WhatsApp service error:`, error);
      return {
        success: false,
        error: (error as Error).message
      };
    }
  }

  getProvider(): NotificationProvider {
    return this.provider;
  }

  /**
   * Add delay between messages to avoid rate limiting
   */
  static async delay(ms: number = 1000): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export singleton instance
export const whatsAppService = new WhatsAppService();