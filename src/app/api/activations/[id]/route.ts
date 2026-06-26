import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Activation } from '@/models/Activation';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user } = await requireAuth();
    const { id } = await params;

    await connectDB();

    const activation = await Activation.findOne({
      _id: id,
      userId: user._id,
    }).lean();

    if (!activation) {
      return NextResponse.json(
        { error: 'Activation not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ activation });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json(
      { error: 'Failed to fetch activation' },
      { status: 500 }
    );
  }
}
