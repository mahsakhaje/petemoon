interface SmsProvider {
  sendOtp(phone: string, code: string): Promise<void>;
}

class MockSmsProvider implements SmsProvider {
  async sendOtp(phone: string, code: string): Promise<void> {
    console.log(`[MOCK SMS] To: ${phone} | OTP: ${code}`);
  }
}

class KavehNegarSmsProvider implements SmsProvider {
  private apiKey: string;
  private sender: string;

  constructor() {
    this.apiKey = process.env.KAVENEGAR_API_KEY ?? '';
    this.sender = process.env.KAVENEGAR_SENDER ?? '';
    if (!this.apiKey) {
      throw new Error('KAVENEGAR_API_KEY is not set');
    }
  }

  async sendOtp(phone: string, code: string): Promise<void> {
    const url = `https://api.kavenegar.com/v1/${this.apiKey}/sms/send.json`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        receptor: phone,
        sender: this.sender,
        message: `کد تأیید شما: ${code}`,
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`KavehNegar error: ${response.status} — ${body}`);
    }
  }
}

function createSmsProvider(): SmsProvider {
  const provider = process.env.SMS_PROVIDER ?? 'mock';
  switch (provider) {
    case 'kavenegar':
      return new KavehNegarSmsProvider();
    case 'mock':
    default:
      return new MockSmsProvider();
  }
}

export const smsService = createSmsProvider();
