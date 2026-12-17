import type { RequestHandler } from 'express';
import { userRepository } from '../repositories/user.repository';
import { ApiError } from '../utils/ApiError';
import { verifyAuthToken } from '../utils/jwt';
import { toPublicUser } from '../utils/mappers';
import type { Role } from '../types/domain';

/** Verifies the Bearer token and attaches the current user to the request. */
export const authenticate: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(ApiError.unauthorized('A Bearer token is required for this endpoint.'));
  }

  try {
    const payload = verifyAuthToken(header.slice(7).trim());
    const user = await userRepository.findById(payload.sub);
    if (!user) return next(ApiError.unauthorized('Your session is no longer valid.'));

    req.user = toPublicUser(user);
    next();
  } catch (error) {
    next(error);
  }
};

/** Restricts a route to one or more roles. Must be used after `authenticate`. */
export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden('You do not have permission to perform this action.'));
    }
    next();
  };
