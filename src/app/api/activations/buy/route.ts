import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Activation } from '@/models/Activation';
import { getBestPricing } from '@/providers/adapter';
import { getUSDToNGNRate } from '@/lib/exchange-rate';
import { calculatePrice } from '@/lib/pricing';
import { initializePayment } from '@/lib/paystack';
import { checkRateLimit } from '@/lib/rate-limit';
import { logAudit } from '@/lib/audit';
import { v4 as uuidv4 } from 'uuid';
import { addMinutes } from 'date-fns';

export async function POST(req: NextRequest) {
  try {
    const { user } = await requireAuth();
    const ip = req.headers.get('x-forwarded-for') || 'unknown';

    const { allowed } = await checkRateLimit(`buy:${user._id}`, 'auth');
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Slow down.' },
        { status: 429 }
      );
    }

    const { service, country } = await req.json();

    if (!service || !country) {
      return NextResponse.json(
        { error: 'Service and country are required' },
        { status: 400 }
      );
    }

    await connectDB();

    const bestOption = await getBestPricing(service, country);
    if (!bestOption) {
      return NextResponse.json(
        { error: `No providers available for ${service} in ${country}` },
        { status: 404 }
      );
    }

    const exchangeRate = await getUSDToNGNRate();
    const priceBreakdown = await calculatePrice(
      bestOption.pricing.cost,
      exchangeRate.rate,
      bestOption.provider
    );

    const paymentReference = `PAY-${uuidv4().slice(0, 8).toUpperCase()}`;
    const expiresAt = addMinutes(new Date(), 5);

    const activation = await Activation.create({
      userId: user._id,
      provider: bestOption.provider,
      service,
      country,
      phoneNumber: null,
      providerActivationId: null,
      providerCostUSD: priceBreakdown.providerCostUSD,
      providerCostNGN: priceBreakdown.providerCostNGN,
      sellingPrice: priceBreakdown.sellingPrice,
      profit: priceBreakdown.profit,
      paymentReference,
      paymentAmount: priceBreakdown.sellingPrice,
      status: 'WAITING_PAYMENT',
      expiresAt,
    });

    const payment = await initializePayment({
      email: user.email,
      amount: priceBreakdown.sellingPrice,
      reference: paymentReference,
      metadata: {
        activationId: activation._id.toString(),
        userId: user._id.toString(),
        service,
        country,
      },
    });

    await logAudit({
      userId: user._id.toString(),
      action: 'activation.buy_initiated',
      resource: 'activation',
      resourceId: activation._id.toString(),
      details: { service, country, provider: bestOption.provider, price: priceBreakdown.sellingPrice },
      ip,
      userAgent: req.headers.get('user-agent') || undefined,
    });

    return NextResponse.json({
      activationId: activation._id,
      paymentReference,
      paymentUrl: payment.data.authorization_url,
      accessCode: payment.data.access_code,
      sellingPrice: priceBreakdown.sellingPrice,
      providerCostUSD: priceBreakdown.providerCostUSD,
      exchangeRate: priceBreakdown.exchangeRate,
      profit: priceBreakdown.profit,
      expiresAt,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Buy error:', error);
    return NextResponse.json(
      { error: 'Failed to initiate purchase' },
      { status: 500 }
    );
  }
}
