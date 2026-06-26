import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { getAllPricing } from '@/providers/adapter';
import { getUSDToNGNRate } from '@/lib/exchange-rate';
import { calculatePrice } from '@/lib/pricing';
import { checkRateLimit } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth();
    const ip = req.headers.get('x-forwarded-for') || 'unknown';

    const { allowed } = await checkRateLimit(`search:${user._id}`);
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(req.url);
    const service = searchParams.get('service');
    const country = searchParams.get('country');

    if (!service || !country) {
      return NextResponse.json(
        { error: 'Service and country are required' },
        { status: 400 }
      );
    }

    const pricingResults = await getAllPricing(service, country);

    if (pricingResults.length === 0) {
      return NextResponse.json(
        {
          available: false,
          message: `No providers available for ${service} in ${country}`,
          options: [],
        }
      );
    }

    const exchangeRate = await getUSDToNGNRate();

    const options = [];
    for (const result of pricingResults) {
      const priceBreakdown = await calculatePrice(
        result.pricing.cost,
        exchangeRate.rate,
        result.provider
      );

      options.push({
        provider: result.provider,
        providerCostUSD: priceBreakdown.providerCostUSD,
        exchangeRate: priceBreakdown.exchangeRate,
        providerCostNGN: priceBreakdown.providerCostNGN,
        profit: priceBreakdown.profit,
        sellingPrice: priceBreakdown.sellingPrice,
      });
    }

    return NextResponse.json({
      available: true,
      service,
      country,
      exchangeRate: exchangeRate.rate,
      bestOption: options[0],
      allOptions: options,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Failed to search activations' },
      { status: 500 }
    );
  }
}
