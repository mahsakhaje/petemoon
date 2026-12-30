import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../lib/jwt';
import { prisma } from '../lib/prisma';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  let payload: JwtPayload;
  try {
    payload = verifyToken(authHeader.slice(7));
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
    return;
  }

  // A token outlives a deleted account or a removed admin right, so both are checked here.
  if (payload.role !== 'provider') {
    try {
      const user = await prisma.user.findUnique({ where: { id: payload.id }, select: { deletedAt: true, isAdmin: true } });
      if (!user || user.deletedAt) {
        res.status(401).json({ message: 'Account no longer exists' });
        return;
      }
      payload = { ...payload, role: user.isAdmin ? 'admin' : 'user' };
    } catch (error) {
      next(error);
      return;
    }
  }

  req.user = payload;
  next();
}

export function requireRole(...roles: JwtPayload['role'][]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }
    next();
  };
}
