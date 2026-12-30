interface SmsProvider {
  sendOtp(phone: string, code: string, webDomain?: string): Promise<void>;
  send(phone: string, message: string): Promise<void>;
}

// The last line lets Chrome on Android fill in the code by itself, on that website only (WebOTP).
const otpMessage = (code: string, webDomain?: string) =>
  `کد تأیید پت‌مون: ${code}` + (webDomain ? `\n\n@${webDomain} #${code}` : '');

class MockSmsProvider implements SmsProvider {
  async sendOtp(phone: string, code: string, webDomain?: string): Promise<void> {
    console.log(`[MOCK SMS] To: ${phone} | OTP: ${code}${webDomain ? ` | @${webDomain} #${code}` : ''}`);
  }

  async send(phone: string, message: string): Promise<void> {
    console.log(`[MOCK SMS] To: ${phone} | ${message}`);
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

  sendOtp(phone: string, code: string, webDomain?: string): Promise<void> {
    return this.send(phone, otpMessage(code, webDomain));
  }

  async send(phone: string, message: string): Promise<void> {
    const url = `https://api.kavenegar.com/v1/${this.apiKey}/sms/send.json`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        receptor: phone,
        sender: this.sender,
        message,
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
