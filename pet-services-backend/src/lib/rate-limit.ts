import { NextFunction, Request, Response } from 'express';

// A small in-memory limit per IP address. It is enough for one server; several servers would need a shared store.
export function rateLimit(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req: Request, res: Response, next: NextFunction): void => {
    if (process.env.RATE_LIMIT === 'off') return next();
    const now = Date.now();
    if (hits.size > 10_000) for (const [key, v] of hits) if (v.resetAt < now) hits.delete(key);
    const key = req.ip ?? 'unknown';
    let entry = hits.get(key);
    if (!entry || entry.resetAt < now) hits.set(key, (entry = { count: 0, resetAt: now + windowMs }));
    if (++entry.count > max) res.status(429).json({ message: 'Too many requests, try again later' });
    else next();
  };
}
