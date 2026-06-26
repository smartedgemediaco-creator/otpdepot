export interface ProviderPricing {
  service: string;
  country: string;
  cost: number;
  currency: string;
  available: boolean;
}

export interface ProviderActivationResult {
  activationId: string;
  phoneNumber: string;
  cost: number;
  currency: string;
}

export interface ProviderOTPResult {
  status: 'WAITING' | 'RECEIVED' | 'EXPIRED' | 'CANCELLED';
  otpCode: string | null;
}

export interface ProviderCheckNumberResult {
  available: boolean;
  phoneNumber: string | null;
}

export interface ProviderAdapterInterface {
  name: string;
  getServicePricing(service: string, country: string): Promise<ProviderPricing | null>;
  createActivation(service: string, country: string): Promise<ProviderActivationResult>;
  checkOTP(activationId: string): Promise<ProviderOTPResult>;
  cancelActivation(activationId: string): Promise<boolean>;
  getBalance(): Promise<number>;
}
