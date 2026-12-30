import jwt from 'jsonwebtoken';
import { config } from './config';

const JWT_SECRET = config.jwtSecret;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '7d';

export interface JwtPayload {
  id: string;
  phone: string;
  role: 'user' | 'provider' | 'admin';
  providerType?: string;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}
