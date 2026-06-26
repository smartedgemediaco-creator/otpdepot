import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Activation } from '@/models/Activation';
import { getProvider } from '@/providers/adapter';
import { ProviderName } from '@/providers/adapter';
import { logAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  try {
    const { user } = await requireAuth();
    const { activationId } = await req.json();

    if (!activationId) {
      return NextResponse.json(
        { error: 'Activation ID is required' },
        { status: 400 }
      );
    }

    await connectDB();

    const activation = await Activation.findOne({
      _id: activationId,
      userId: user._id,
    });

    if (!activation) {
      return NextResponse.json(
        { error: 'Activation not found' },
        { status: 404 }
      );
    }

    if (activation.status !== 'WAITING_FOR_CODE') {
      return NextResponse.json({
        status: activation.status,
        otpCode: activation.otpCode,
        phoneNumber: activation.phoneNumber,
      });
    }

    if (new Date() > activation.expiresAt) {
      activation.status = 'EXPIRED';
      await activation.save();

      await logAudit({
        userId: user._id.toString(),
        action: 'activation.expired',
        resource: 'activation',
        resourceId: activation._id.toString(),
      });

      return NextResponse.json({
        status: 'EXPIRED',
        otpCode: null,
        phoneNumber: activation.phoneNumber,
      });
    }

    try {
      const provider = getProvider(activation.provider as ProviderName);
      const result = await provider.checkOTP(activation.providerActivationId!);

      if (result.status === 'RECEIVED' && result.otpCode) {
        activation.otpCode = result.otpCode;
        activation.status = 'COMPLETED';
        await activation.save();

        await logAudit({
          userId: user._id.toString(),
          action: 'activation.otp_received',
          resource: 'activation',
          resourceId: activation._id.toString(),
          details: { otpCode: result.otpCode },
        });
      }

      return NextResponse.json({
        status: result.status,
        otpCode: activation.otpCode,
        phoneNumber: activation.phoneNumber,
      });
    } catch {
      return NextResponse.json({
        status: activation.status,
        otpCode: activation.otpCode,
        phoneNumber: activation.phoneNumber,
      });
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Check OTP error:', error);
    return NextResponse.json(
      { error: 'Failed to check OTP' },
      { status: 500 }
    );
  }
}
