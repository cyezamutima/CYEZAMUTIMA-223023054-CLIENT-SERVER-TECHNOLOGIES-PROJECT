import type { RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';
import { ApiError } from '../utils/ApiError';

type RequestSource = 'body' | 'query' | 'params';

/**
 * Validates and coerces a request part with Zod. Parsed values replace the raw input,
 * so controllers always receive typed, normalised data.
 */
export const validate =
  (schema: ZodTypeAny, source: RequestSource = 'body'): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.length ? issue.path.join('.') : source,
        message: issue.message,
      }));
      return next(ApiError.unprocessable('Please correct the highlighted fields.', errors));
    }

    if (source === 'query') {
      Object.defineProperty(req, 'query', {
        value: result.data,
        writable: true,
        configurable: true,
        enumerable: true,
      });
    } else {
      req[source] = result.data as never;
    }

    next();
  };
