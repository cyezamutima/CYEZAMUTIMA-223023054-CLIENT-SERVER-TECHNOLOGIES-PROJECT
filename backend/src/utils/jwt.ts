import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import type { AuthPayload, PublicUser } from '../types/domain';
import { ApiError } from './ApiError';

export const signAuthToken = (user: PublicUser): string => {
  const payload: AuthPayload = { sub: user.id, role: user.role };
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
};

export const verifyAuthToken = (token: string): AuthPayload => {
  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    if (
      typeof decoded === 'string' ||
      typeof decoded.sub !== 'string' ||
      (decoded.role !== 'user' && decoded.role !== 'admin')
    ) {
      throw ApiError.unauthorized('Invalid or expired session');
    }
    return { sub: decoded.sub, role: decoded.role };
  } catch {
    throw ApiError.unauthorized('Invalid or expired session');
  }
};
