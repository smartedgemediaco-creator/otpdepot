import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Activation } from '@/models/Activation';

export async function GET(req: NextRequest) {
  try {
    const { user } = await requireAuth();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '20');
    const page = parseInt(searchParams.get('page') || '1');
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = { userId: user._id };
    if (status) filter.status = status;

    const [activations, total] = await Promise.all([
      Activation.find(filter)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip)
        .lean(),
      Activation.countDocuments(filter),
    ]);

    return NextResponse.json({
      activations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Failed to fetch activations' },
      { status: 500 }
    );
  }
}
