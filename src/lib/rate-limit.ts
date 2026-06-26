import { redis } from './redis';

interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

const defaults: Record<string, RateLimitConfig> = {
  default: { maxRequests: 30, windowMs: 60_000 },
  auth: { maxRequests: 5, windowMs: 60_000 },
  api: { maxRequests: 60, windowMs: 60_000 },
  admin: { maxRequests: 100, windowMs: 60_000 },
  webhook: { maxRequests: 200, windowMs: 60_000 },
};

export async function checkRateLimit(
  key: string,
  type: keyof typeof defaults = 'default'
): Promise<{ allowed: boolean; remaining: number; resetInMs: number }> {
  try {
    const config = defaults[type] || defaults.default;
    const redisKey = `ratelimit:${type}:${key}`;
    const now = Date.now();
    const windowStart = now - config.windowMs;

    const multi = redis.multi();

    multi.zremrangebyscore(redisKey, 0, windowStart);
    multi.zadd(redisKey, now, `${now}-${Math.random()}`);
    multi.zcard(redisKey);
    multi.expire(redisKey, Math.ceil(config.windowMs / 1000));

    const results = await multi.exec();
    const requestCount = (results?.[2]?.[1] as number) ?? 0;

    const allowed = requestCount <= config.maxRequests;
    const remaining = Math.max(0, config.maxRequests - requestCount);

    return { allowed, remaining, resetInMs: config.windowMs };
  } catch {
    return { allowed: true, remaining: 999, resetInMs: 0 };
  }
}
