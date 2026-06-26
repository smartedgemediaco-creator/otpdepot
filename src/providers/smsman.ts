import {
  ProviderAdapterInterface,
  ProviderPricing,
  ProviderActivationResult,
  ProviderOTPResult,
} from './types';

const BASE_URL = 'https://api.sms-man.com/control';
const API_KEY = process.env.SMSMAN_API_KEY!;

export class SMSManAdapter implements ProviderAdapterInterface {
  name = 'smsman';

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!res.ok) {
      throw new Error(`SMS-Man API error: ${res.status} ${res.statusText}`);
    }

    return res.json();
  }

  async getServicePricing(
    service: string,
    country: string
  ): Promise<ProviderPricing | null> {
    try {
      const data = await this.request<{
        success: boolean;
        data?: {
          price: number;
          count: number;
        };
      }>(
        `/get_price?token=${API_KEY}&country_id=${country.toLowerCase()}&application_id=${service.toLowerCase()}`
      );

      if (!data.success || !data.data) return null;

      return {
        service,
        country,
        cost: data.data.price,
        currency: 'RUB',
        available: data.data.count > 0,
      };
    } catch {
      return null;
    }
  }

  async createActivation(
    service: string,
    country: string
  ): Promise<ProviderActivationResult> {
    const data = await this.request<{
      success: boolean;
      data?: {
        request_id: string;
        phone: string;
        price: number;
      };
    }>(
      `/get_number?token=${API_KEY}&country_id=${country.toLowerCase()}&application_id=${service.toLowerCase()}`,
      { method: 'GET' }
    );

    if (!data.success || !data.data) {
      throw new Error('SMS-Man activation failed');
    }

    return {
      activationId: data.data.request_id,
      phoneNumber: data.data.phone,
      cost: data.data.price,
      currency: 'RUB',
    };
  }

  async checkOTP(activationId: string): Promise<ProviderOTPResult> {
    const data = await this.request<{
      success: boolean;
      data?: {
        status: string;
        sms_text?: string;
      };
    }>(`/get_sms?token=${API_KEY}&request_id=${activationId}`);

    if (!data.success || !data.data) {
      return { status: 'WAITING', otpCode: null };
    }

    if (data.data.status === 'RECEIVED' && data.data.sms_text) {
      const match = data.data.sms_text.match(/\b(\d{4,8})\b/);
      const otpCode = match ? match[1] : data.data.sms_text;
      return { status: 'RECEIVED', otpCode };
    }

    if (data.data.status === 'TIMEOUT' || data.data.status === 'CANCELED') {
      return { status: 'EXPIRED', otpCode: null };
    }

    return { status: 'WAITING', otpCode: null };
  }

  async cancelActivation(activationId: string): Promise<boolean> {
    try {
      const data = await this.request<{ success: boolean }>(
        `/set_status?token=${API_KEY}&request_id=${activationId}&status=cancel`
      );
      return data.success;
    } catch {
      return false;
    }
  }

  async getBalance(): Promise<number> {
    const data = await this.request<{ success: boolean; data?: { balance: number } }>(
      `/get_balance?token=${API_KEY}`
    );
    return data.data?.balance ?? 0;
  }
}
