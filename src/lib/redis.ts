import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL!;

declare global {
  var redisClient: Redis | undefined;
}

export const redis =
  global.redisClient ??
  new Redis(REDIS_URL, {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      if (times > 3) return null;
      return Math.min(times * 200, 2000);
    },
    lazyConnect: true,
  });

if (process.env.NODE_ENV !== 'production') {
  global.redisClient = redis;
}
