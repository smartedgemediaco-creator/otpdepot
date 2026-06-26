import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Settings } from '@/models/Settings';
import { logAudit } from '@/lib/audit';

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    return NextResponse.json({ providers: settings.providers, defaults: {
      defaultProfitMultiplier: settings.defaultProfitMultiplier,
      defaultMinProfit: settings.defaultMinProfit,
    } });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === 'Unauthorized' || error.message === 'Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Failed to fetch providers' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { user: admin } = await requireAdmin();
    await connectDB();

    const { providerName, updates } = await req.json();

    if (!providerName || !updates) {
      return NextResponse.json(
        { error: 'Provider name and updates are required' },
        { status: 400 }
      );
    }

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({});
    }

    const providerIndex = settings.providers.findIndex(
      (p: { name: string }) => p.name === providerName
    );

    if (providerIndex === -1) {
      return NextResponse.json(
        { error: `Provider ${providerName} not found` },
        { status: 404 }
      );
    }

    if (typeof updates.enabled === 'boolean') {
      settings.providers[providerIndex].enabled = updates.enabled;
    }
    if (typeof updates.profitMultiplier === 'number') {
      settings.providers[providerIndex].profitMultiplier = updates.profitMultiplier;
    }
    if (typeof updates.minProfit === 'number') {
      settings.providers[providerIndex].minProfit = updates.minProfit;
    }

    await settings.save();

    await logAudit({
      userId: admin._id.toString(),
      action: 'admin.update_provider',
      resource: 'settings',
      details: { providerName, updates },
    });

    return NextResponse.json({ providers: settings.providers });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === 'Unauthorized' || error.message === 'Forbidden')) {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Failed to update provider' }, { status: 500 });
  }
}
