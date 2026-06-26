export interface ExchangeRateResult {
  rate: number;
  source: string;
  timestamp: number;
}

export async function getUSDToNGNRate(): Promise<ExchangeRateResult> {
  const sources = [
    fetchExchangeRateApi,
    fetchFloatRates,
  ];

  for (const source of sources) {
    try {
      const result = await source();
      if (result.rate > 0) return result;
    } catch {
      continue;
    }
  }

  throw new Error('All exchange rate sources failed');
}

async function fetchExchangeRateApi(): Promise<ExchangeRateResult> {
  const res = await fetch(
    'https://api.exchangerate-api.com/v4/latest/USD',
    { next: { revalidate: 0 } }
  );
  const data = await res.json();
  return {
    rate: data.rates.NGN,
    source: 'exchangerate-api',
    timestamp: Date.now(),
  };
}

async function fetchFloatRates(): Promise<ExchangeRateResult> {
  const res = await fetch(
    'https://api.floatrates.com/daily/usd.json',
    { next: { revalidate: 0 } }
  );
  const data = await res.json();
  return {
    rate: data.ngn.rate,
    source: 'floatrates',
    timestamp: Date.now(),
  };
}
