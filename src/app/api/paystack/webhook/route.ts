import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Activation } from '@/models/Activation';
import { User } from '@/models/User';
import { verifyWebhookSignature } from '@/lib/paystack';
import { getProvider } from '@/providers/adapter';
import { ProviderName } from '@/providers/adapter';
import { checkRateLimit } from '@/lib/rate-limit';
import { logAudit } from '@/lib/audit';
import { addMinutes } from 'date-fns';
import { getAllPricing } from '@/providers/adapter';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const { allowed } = await checkRateLimit(`webhook:${ip}`, 'webhook');
    if (!allowed) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    const body = await req.text();
    const signature = req.headers.get('x-paystack-signature') || '';

    if (!verifyWebhookSignature(body, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(body);

    if (event.event !== 'charge.success') {
      return NextResponse.json({ received: true });
    }

    const reference = event.data.reference;
    const metadata = event.data.metadata || {};

    await connectDB();

    const activation = await Activation.findOne({ paymentReference: reference });

    if (!activation) {
      return NextResponse.json({ error: 'Activation not found' }, { status: 404 });
    }

    if (activation.status !== 'WAITING_PAYMENT') {
      return NextResponse.json({ received: true });
    }

    const user = await User.findById(activation.userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const provider = getProvider(activation.provider as ProviderName);

    try {
      const result = await provider.createActivation(
        activation.service,
        activation.country
      );

      activation.phoneNumber = result.phoneNumber;
      activation.providerActivationId = result.activationId;
      activation.status = 'WAITING_FOR_CODE';
      activation.expiresAt = addMinutes(new Date(), 15);
      await activation.save();

      await logAudit({
        userId: user._id.toString(),
        action: 'activation.purchased',
        resource: 'activation',
        resourceId: activation._id.toString(),
        details: {
          provider: activation.provider,
          service: activation.service,
          phone: result.phoneNumber,
          cost: result.cost,
        },
        ip,
      });

      return NextResponse.json({ received: true });
    } catch (error) {
      console.error(`Provider ${activation.provider} failed:`, error);

      activation.failoverAttempted = true;
      activation.failoverProviders = [activation.provider];

      const pricingResults = await getAllPricing(activation.service, activation.country);
      const availableProviders = pricingResults
        .map((p) => p.provider)
        .filter((p) => p !== activation.provider);

      let activated = false;

      for (const failoverProvider of availableProviders) {
        if (activated) break;

        try {
          const failoverInstance = getProvider(failoverProvider as ProviderName);
          const result = await failoverInstance.createActivation(
            activation.service,
            activation.country
          );

          activation.provider = failoverProvider as ProviderName;
          activation.phoneNumber = result.phoneNumber;
          activation.providerActivationId = result.activationId;
          activation.status = 'WAITING_FOR_CODE';
          activation.expiresAt = addMinutes(new Date(), 15);
          activation.failoverProviders.push(failoverProvider);
          await activation.save();

          activated = true;

          await logAudit({
            userId: user._id.toString(),
            action: 'activation.failover_success',
            resource: 'activation',
            resourceId: activation._id.toString(),
            details: {
              failedProvider: activation.failoverProviders[0],
              newProvider: failoverProvider,
            },
            ip,
          });

          return NextResponse.json({ received: true });
        } catch (failoverError) {
          activation.failoverProviders.push(failoverProvider);
          await activation.save();
          console.error(`Failover ${failoverProvider} failed:`, failoverError);
        }
      }

      if (!activated) {
        activation.status = 'FAILED';
        activation.expiresAt = addMinutes(new Date(), 15);
        await activation.save();

        await logAudit({
          userId: user._id.toString(),
          action: 'activation.all_providers_failed',
          resource: 'activation',
          resourceId: activation._id.toString(),
          details: { attemptedProviders: activation.failoverProviders },
          ip,
        });
      }

      return NextResponse.json({ received: true });
    }
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ received: true });
  }
}
