import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
  };
}

export function verifyToken(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token requerido.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();

  if (!token) {
    res.status(401).json({ error: 'Token requerido.' });
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as { id?: unknown; email?: unknown } | string;

    if (typeof decoded !== 'object' || decoded === null) {
      res.status(401).json({ error: 'Token invalido.' });
      return;
    }

    const userId = Number(decoded.id);
    const userEmail = typeof decoded.email === 'string' ? decoded.email : '';

    if (!Number.isInteger(userId) || userId <= 0 || !userEmail) {
      res.status(401).json({ error: 'Token invalido.' });
      return;
    }

    req.user = { id: userId, email: userEmail };
    next();
  } catch (error) {
    res.status(401).json({ error: 'Token invalido o expirado.' });
  }
}
