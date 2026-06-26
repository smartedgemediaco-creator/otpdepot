import { connectDB } from './db';
import { Settings } from '@/models/Settings';

export interface PriceBreakdown {
  providerCostUSD: number;
  exchangeRate: number;
  providerCostNGN: number;
  profit: number;
  sellingPrice: number;
}

export async function calculatePrice(
  providerCostUSD: number,
  exchangeRate: number,
  providerName?: string
): Promise<PriceBreakdown> {
  await connectDB();
  const settings = await Settings.findOne();
  const providerCostNGN = providerCostUSD * exchangeRate;

  let profitMultiplier = settings?.defaultProfitMultiplier ?? 0.5;
  let minProfit = settings?.defaultMinProfit ?? 500;

  if (providerName && settings) {
    const providerConfig = settings.providers.find(
      (p: { name: string }) => p.name === providerName
    );
    if (providerConfig) {
      profitMultiplier = providerConfig.profitMultiplier;
      minProfit = providerConfig.minProfit;
    }
  }

  const profit = Math.max(minProfit, providerCostNGN * profitMultiplier);
  const sellingPrice = Math.ceil((providerCostNGN + profit) / 10) * 10;

  return {
    providerCostUSD,
    exchangeRate,
    providerCostNGN: Math.round(providerCostNGN * 100) / 100,
    profit: Math.round(profit),
    sellingPrice,
  };
}
