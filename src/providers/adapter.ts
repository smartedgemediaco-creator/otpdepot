import { connectDB } from '@/lib/db';
import { Settings } from '@/models/Settings';
import { SMSPoolAdapter } from './smspool';
import { FiveSimAdapter } from './fivesim';
import { SMSManAdapter } from './smsman';
import { ProviderAdapterInterface, ProviderPricing } from './types';

export type ProviderName = 'smspool' | 'fivesim' | 'smsman';

function createProvider(name: ProviderName): ProviderAdapterInterface {
  switch (name) {
    case 'smspool':
      return new SMSPoolAdapter();
    case 'fivesim':
      return new FiveSimAdapter();
    case 'smsman':
      return new SMSManAdapter();
    default:
      throw new Error(`Unknown provider: ${name}`);
  }
}

export async function getEnabledProviders(): Promise<ProviderName[]> {
  await connectDB();
  const settings = await Settings.findOne();
  if (!settings) return ['smspool', 'fivesim', 'smsman'];

  return settings.providers
    .filter((p: { enabled: boolean }) => p.enabled)
    .map((p: { name: string }) => p.name as ProviderName);
}

export async function getBestPricing(
  service: string,
  country: string
): Promise<{
  provider: ProviderName;
  pricing: ProviderPricing;
} | null> {
  const enabledProviders = await getEnabledProviders();
  const results: { provider: ProviderName; pricing: ProviderPricing }[] = [];

  for (const providerName of enabledProviders) {
    try {
      const provider = createProvider(providerName);
      const pricing = await provider.getServicePricing(service, country);
      if (pricing && pricing.available) {
        results.push({ provider: providerName, pricing });
      }
    } catch {
      continue;
    }
  }

  if (results.length === 0) return null;

  results.sort((a, b) => a.pricing.cost - b.pricing.cost);
  return results[0];
}

export async function getAllPricing(
  service: string,
  country: string
): Promise<{ provider: ProviderName; pricing: ProviderPricing }[]> {
  const enabledProviders = await getEnabledProviders();
  const results: { provider: ProviderName; pricing: ProviderPricing }[] = [];

  for (const providerName of enabledProviders) {
    try {
      const provider = createProvider(providerName);
      const pricing = await provider.getServicePricing(service, country);
      if (pricing && pricing.available) {
        results.push({ provider: providerName, pricing });
      }
    } catch {
      continue;
    }
  }

  results.sort((a, b) => a.pricing.cost - b.pricing.cost);
  return results;
}

export function getProvider(name: ProviderName): ProviderAdapterInterface {
  return createProvider(name);
}
