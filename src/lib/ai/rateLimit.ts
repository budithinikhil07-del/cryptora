interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  identifier: string,
  maxPerMinute: number
): RateLimitResult {
  const now = Date.now();
  const windowMs = 60_000;
  const existing = buckets.get(identifier);

  if (!existing || now >= existing.resetAt) {
    buckets.set(identifier, { count: 1, resetAt: now + windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, maxPerMinute - 1),
      retryAfterSeconds: 0,
    };
  }

  if (existing.count >= maxPerMinute) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000)
    );
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxPerMinute - existing.count),
    retryAfterSeconds: 0,
  };
}
