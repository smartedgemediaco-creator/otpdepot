import {
  ProviderAdapterInterface,
  ProviderPricing,
  ProviderActivationResult,
  ProviderOTPResult,
} from './types';

const BASE_URL = 'https://5sim.net/v1';
const API_KEY = process.env.FIVESIM_API_KEY!;

export class FiveSimAdapter implements ProviderAdapterInterface {
  name = 'fivesim';

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
        ...options?.headers,
      },
    });

    if (!res.ok) {
      throw new Error(`5SIM API error: ${res.status} ${res.statusText}`);
    }

    return res.json();
  }

  async getServicePricing(
    service: string,
    country: string
  ): Promise<ProviderPricing | null> {
    try {
      const data = await this.request<Record<string, { [key: string]: { cost: number } }>>(
        `/guest/prices?country=${country.toLowerCase()}&product=${service.toLowerCase()}`
      );

      const countryData = data[country.toLowerCase()];
      if (!countryData) return null;

      const serviceData = countryData[service.toLowerCase()];
      if (!serviceData) return null;

      return {
        service,
        country,
        cost: serviceData.cost,
        currency: 'RUB',
        available: true,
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
      id: number;
      phone: string;
      price: number;
      status: string;
    }>(`/user/buy/activation/${country.toLowerCase()}/${service.toLowerCase()}`, {
      method: 'GET',
    });

    return {
      activationId: String(data.id),
      phoneNumber: data.phone,
      cost: data.price,
      currency: 'RUB',
    };
  }

  async checkOTP(activationId: string): Promise<ProviderOTPResult> {
    const data = await this.request<{
      id: number;
      status: string;
      sms?: Array<{ text: string; code: string; date: string }>;
    }>(`/user/check/${activationId}`);

    if (data.status === 'RECEIVED' || data.status === 'FINISHED') {
      const otpCode =
        data.sms && data.sms.length > 0
          ? data.sms[0].code || data.sms[0].text
          : null;
      return { status: 'RECEIVED', otpCode };
    }

    if (data.status === 'TIMEOUT' || data.status === 'CANCELED') {
      return { status: 'EXPIRED', otpCode: null };
    }

    return { status: 'WAITING', otpCode: null };
  }

  async cancelActivation(activationId: string): Promise<boolean> {
    try {
      await this.request(`/user/cancel/${activationId}`, { method: 'GET' });
      return true;
    } catch {
      return false;
    }
  }

  async getBalance(): Promise<number> {
    const data = await this.request<{ balance: number }>('/user/profile');
    return data.balance;
  }
}
