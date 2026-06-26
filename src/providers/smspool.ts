import {
  ProviderAdapterInterface,
  ProviderPricing,
  ProviderActivationResult,
  ProviderOTPResult,
} from './types';

const BASE_URL = 'https://api.smspool.net';
const API_KEY = process.env.SMSPOOL_API_KEY!;

export class SMSPoolAdapter implements ProviderAdapterInterface {
  name = 'smspool';

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_KEY,
        ...options?.headers,
      },
    });

    if (!res.ok) {
      throw new Error(`SMSPool API error: ${res.status} ${res.statusText}`);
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
          in_stock: boolean;
        };
        message?: string;
      }>(`/purchase/country/${country.toLowerCase()}/service/${service.toLowerCase()}`);

      if (!data.success || !data.data) return null;

      return {
        service,
        country,
        cost: data.data.price,
        currency: 'USD',
        available: data.data.in_stock,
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
        activation_id: string;
        phone_number: string;
        cost: number;
      };
    }>('/purchase', {
      method: 'POST',
      body: JSON.stringify({
        country: country.toLowerCase(),
        service: service.toLowerCase(),
        quantity: 1,
      }),
    });

    if (!data.success || !data.data) {
      throw new Error('SMSPool activation failed');
    }

    return {
      activationId: data.data.activation_id,
      phoneNumber: data.data.phone_number,
      cost: data.data.cost,
      currency: 'USD',
    };
  }

  async checkOTP(activationId: string): Promise<ProviderOTPResult> {
    const data = await this.request<{
      success: boolean;
      data?: {
        status: number;
        sms_text?: string;
      };
    }>(`/sms/status/${activationId}`);

    if (!data.success || !data.data) {
      return { status: 'WAITING', otpCode: null };
    }

    const statusMap: Record<number, ProviderOTPResult['status']> = {
      0: 'WAITING',
      1: 'WAITING',
      2: 'RECEIVED',
      3: 'EXPIRED',
      4: 'CANCELLED',
      5: 'RECEIVED',
    };

    const status = statusMap[data.data.status] || 'WAITING';
    let otpCode: string | null = null;

    if (data.data.sms_text) {
      const match = data.data.sms_text.match(/\b(\d{4,8})\b/);
      otpCode = match ? match[1] : data.data.sms_text;
    }

    return { status, otpCode };
  }

  async cancelActivation(activationId: string): Promise<boolean> {
    const data = await this.request<{ success: boolean }>('/sms/cancel', {
      method: 'POST',
      body: JSON.stringify({ activation_id: activationId }),
    });
    return data.success;
  }

  async getBalance(): Promise<number> {
    const data = await this.request<{ success: boolean; data?: { balance: number } }>(
      '/user/balance'
    );
    return data.data?.balance ?? 0;
  }
}
