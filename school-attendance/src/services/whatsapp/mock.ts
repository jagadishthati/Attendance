import { NotificationResult } from '@/types';

/**
 * Mock WhatsApp service for testing
 * Simulates sending WhatsApp messages with random delays and success rates
 */
export class MockWhatsAppService {
  private successRate: number;
  private minDelay: number;
  private maxDelay: number;

  constructor(successRate = 0.9, minDelay = 500, maxDelay = 2000) {
    this.successRate = successRate;
    this.minDelay = minDelay;
    this.maxDelay = maxDelay;
  }

  /**
   * Simulate sending a WhatsApp message
   */
  async sendMessage(phoneNumber: string, message: string): Promise<NotificationResult> {
    // Random delay to simulate API call
    const delay = Math.random() * (this.maxDelay - this.minDelay) + this.minDelay;
    await new Promise(resolve => setTimeout(resolve, delay));

    // Simulate success/failure based on success rate
    const isSuccess = Math.random() < this.successRate;

    if (isSuccess) {
      const messageId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      console.log(`📱 Mock WhatsApp SENT to ${phoneNumber}:`);
      console.log(`📄 Message: ${message}`);
      console.log(`🆔 Message ID: ${messageId}`);
      console.log(`⏱️  Delay: ${Math.round(delay)}ms`);
      console.log('---');

      return {
        success: true,
        messageId
      };
    } else {
      const error = this.getRandomError();
      
      console.log(`❌ Mock WhatsApp FAILED to ${phoneNumber}:`);
      console.log(`📄 Message: ${message}`);
      console.log(`💥 Error: ${error}`);
      console.log(`⏱️  Delay: ${Math.round(delay)}ms`);
      console.log('---');

      return {
        success: false,
        error
      };
    }
  }

  private getRandomError(): string {
    const errors = [
      'Invalid phone number',
      'Rate limit exceeded',
      'Network timeout',
      'WhatsApp service unavailable',
      'Invalid message format',
      'Recipient not on WhatsApp'
    ];
    return errors[Math.floor(Math.random() * errors.length)];
  }
}

// Export singleton instance
export const mockWhatsAppService = new MockWhatsAppService();