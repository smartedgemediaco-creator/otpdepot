import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Activation } from '@/models/Activation';
import { initiateRefund } from '@/lib/paystack';
import { logAudit } from '@/lib/audit';

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    await connectDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '50');
    const page = parseInt(searchParams.get('page') || '1');
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;

    const [activations, total] = await Promise.all([
      Activation.find(filter)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip)
        .populate('userId', 'name email')
        .lean(),
      Activation.countDocuments(filter),
    ]);

    return NextResponse.json({
      activations,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === 'Unauthorized' || error.message === 'Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Failed to fetch activations' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { user: admin } = await requireAdmin();
    await connectDB();

    const { activationId, action } = await req.json();

    if (!activationId || !action) {
      return NextResponse.json(
        { error: 'Activation ID and action are required' },
        { status: 400 }
      );
    }

    const activation = await Activation.findById(activationId);
    if (!activation) {
      return NextResponse.json({ error: 'Activation not found' }, { status: 404 });
    }

    if (action === 'refund') {
      if (activation.status === 'REFUNDED') {
        return NextResponse.json({ error: 'Already refunded' }, { status: 400 });
      }

      try {
        const refund = await initiateRefund({
          reference: activation.paymentReference,
          amount: activation.paymentAmount,
        });

        if (refund.status) {
          activation.status = 'REFUNDED';
          activation.refundReference = refund.data?.reference || null;
          await activation.save();

          await logAudit({
            userId: admin._id.toString(),
            action: 'admin.refund_activation',
            resource: 'activation',
            resourceId: activation._id.toString(),
            details: { refundReference: refund.data?.reference },
          });

          return NextResponse.json({ success: true, message: 'Refund initiated' });
        }

        return NextResponse.json(
          { error: 'Refund failed', details: refund.message },
          { status: 400 }
        );
      } catch {
        return NextResponse.json(
          { error: 'Refund processing failed' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === 'Unauthorized' || error.message === 'Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Failed to process action' }, { status: 500 });
  }
}
