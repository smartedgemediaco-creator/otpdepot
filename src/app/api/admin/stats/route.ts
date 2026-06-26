import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { Activation } from '@/models/Activation';
import { User } from '@/models/User';
import { checkRateLimit } from '@/lib/rate-limit';

export async function GET() {
  try {
    const { user } = await requireAdmin();
    const { allowed } = await checkRateLimit(`admin:${user._id}`, 'admin');
    if (!allowed) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    }

    await connectDB();

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalActivations,
      completedActivations,
      failedActivations,
      todayActivations,
      monthActivations,
      totalRevenue,
      monthRevenue,
      totalProfit,
      monthProfit,
      totalUsers,
      newUsersToday,
      providerStats,
      serviceStats,
    ] = await Promise.all([
      Activation.countDocuments(),
      Activation.countDocuments({ status: 'COMPLETED' }),
      Activation.countDocuments({ status: { $in: ['FAILED', 'EXPIRED'] } }),
      Activation.countDocuments({ createdAt: { $gte: todayStart } }),
      Activation.countDocuments({ createdAt: { $gte: thisMonthStart } }),
      Activation.aggregate([
        { $match: { status: 'COMPLETED' } },
        { $group: { _id: null, total: { $sum: '$sellingPrice' } } },
      ]),
      Activation.aggregate([
        { $match: { status: 'COMPLETED', createdAt: { $gte: thisMonthStart } } },
        { $group: { _id: null, total: { $sum: '$sellingPrice' } } },
      ]),
      Activation.aggregate([
        { $match: { status: 'COMPLETED' } },
        { $group: { _id: null, total: { $sum: '$profit' } } },
      ]),
      Activation.aggregate([
        { $match: { status: 'COMPLETED', createdAt: { $gte: thisMonthStart } } },
        { $group: { _id: null, total: { $sum: '$profit' } } },
      ]),
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: todayStart } }),
      Activation.aggregate([
        { $match: { status: 'COMPLETED' } },
        { $group: { _id: '$provider', count: { $sum: 1 }, revenue: { $sum: '$sellingPrice' }, profit: { $sum: '$profit' } } },
      ]),
      Activation.aggregate([
        { $match: { status: 'COMPLETED' } },
        { $group: { _id: '$service', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
    ]);

    const avgDeliveryTime = await Activation.aggregate([
      { $match: { status: 'COMPLETED', otpCode: { $ne: null } } },
      {
        $project: {
          deliveryTime: {
            $subtract: ['$updatedAt', '$createdAt'],
          },
        },
      },
      { $group: { _id: null, avgMs: { $avg: '$deliveryTime' } } },
    ]);

    return NextResponse.json({
      overview: {
        totalActivations,
        completedActivations,
        failedActivations,
        todayActivations,
        monthActivations,
        successRate: totalActivations > 0
          ? Math.round((completedActivations / totalActivations) * 100)
          : 0,
      },
      revenue: {
        total: totalRevenue[0]?.total || 0,
        thisMonth: monthRevenue[0]?.total || 0,
      },
      profit: {
        total: totalProfit[0]?.total || 0,
        thisMonth: monthProfit[0]?.total || 0,
      },
      users: {
        total: totalUsers,
        newToday: newUsersToday,
      },
      providerStats,
      serviceStats,
      avgDeliveryTimeMs: avgDeliveryTime[0]?.avgMs || 0,
    });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === 'Unauthorized' || error.message === 'Forbidden')) {
      return NextResponse.json(
        { error: error.message },
        { status: error.message === 'Unauthorized' ? 401 : 403 }
      );
    }
    console.error('Admin stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
