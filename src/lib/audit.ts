import { connectDB } from './db';
import { AuditLog } from '@/models/AuditLog';
import { headers } from 'next/headers';

export async function logAudit(params: {
  userId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ip?: string;
  userAgent?: string;
}): Promise<void> {
  try {
    await connectDB();
    let ip = params.ip;
    let userAgent = params.userAgent;

    if (!ip || !userAgent) {
      try {
        const headersList = await headers();
        if (!ip) ip = headersList.get('x-forwarded-for') || headersList.get('x-real-ip') || 'unknown';
        if (!userAgent) userAgent = headersList.get('user-agent') || 'unknown';
      } catch {
        ip = ip || 'unknown';
        userAgent = userAgent || 'unknown';
      }
    }

    await AuditLog.create({
      userId: params.userId ? params.userId : null,
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId || null,
      details: params.details || {},
      ip,
      userAgent,
    });
  } catch {
    // Audit logging should never break the main flow
  }
}

export async function getAuditLogs(params: {
  limit?: number;
  offset?: number;
  userId?: string;
  action?: string;
}): Promise<{ logs: Record<string, unknown>[]; total: number }> {
  await connectDB();
  const filter: Record<string, unknown> = {};
  if (params.userId) filter.userId = params.userId;
  if (params.action) filter.action = params.action;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(params.limit ?? 50)
      .skip(params.offset ?? 0)
      .populate('userId', 'name email')
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  return {
    logs: logs as unknown as Record<string, unknown>[],
    total,
  };
}
