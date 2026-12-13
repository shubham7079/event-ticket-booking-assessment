import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../prisma.js';
export type AuthUser = { id: string; role: 'USER' | 'ADMIN' };
declare global { namespace Express { interface Request { user?: AuthUser } } }
export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  let userId: string;
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(500).json({ error: 'JWT_SECRET is not configured' });
    const payload = jwt.verify(token, secret);
    if (typeof payload !== 'object' || typeof payload.id !== 'string') {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }
    userId = payload.id;
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  // Read the current role from PostgreSQL so an old token cannot retain revoked admin access.
  void prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true }
  }).then(user => {
    if (!user) {
      res.status(401).json({ error: 'Invalid session' });
      return;
    }
    req.user = user as AuthUser;
    next();
  }).catch(next);
}

export function adminOnly(req: Request, res: Response, next: NextFunction) {
  if (req.user?.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  next();
}
