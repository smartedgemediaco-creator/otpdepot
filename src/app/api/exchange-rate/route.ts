import { NextResponse } from 'next/server';
import { getUSDToNGNRate } from '@/lib/exchange-rate';
import { checkRateLimit } from '@/lib/rate-limit';

export async function GET() {
  try {
    const rate = await getUSDToNGNRate();
    return NextResponse.json(rate);
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch exchange rate' },
      { status: 502 }
    );
  }
}
