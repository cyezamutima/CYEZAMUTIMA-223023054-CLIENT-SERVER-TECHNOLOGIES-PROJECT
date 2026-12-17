import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';

interface ErrorBody {
  success: false;
  message: string;
  errors?: Array<{ field: string; message: string }>;
}

const buildBody = (message: string, errors?: ErrorBody['errors']): ErrorBody => ({
  success: false,
  message,
  ...(errors && errors.length ? { errors } : {}),
});

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  if (error instanceof ApiError) {
    res.status(error.statusCode).json(buildBody(error.message, error.errors));
    return;
  }

  if (error instanceof ZodError) {
    res.status(422).json(
      buildBody(
        'Please correct the highlighted fields.',
        error.issues.map((issue) => ({
          field: issue.path.join('.') || 'body',
          message: issue.message,
        })),
      ),
    );
    return;
  }

  // Malformed JSON from express.json()
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json(buildBody('Malformed JSON in request body.'));
    return;
  }

  console.error(`[${req.method} ${req.originalUrl}] Unhandled error:`, error);

  res.status(500).json(
    buildBody(
      env.isProduction
        ? 'Something went wrong on our side. Please try again.'
        : `Internal server error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    ),
  );
};
