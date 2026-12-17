export interface FieldError {
  field: string;
  message: string;
}

/**
 * Operational error that the central error middleware can safely surface.
 */
export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly errors?: FieldError[],
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static badRequest(message = 'Bad request', errors?: FieldError[]) {
    return new ApiError(400, message, errors, 'BAD_REQUEST');
  }

  static unauthorized(message = 'Authentication required') {
    return new ApiError(401, message, undefined, 'UNAUTHORIZED');
  }

  static forbidden(message = 'You do not have permission to perform this action') {
    return new ApiError(403, message, undefined, 'FORBIDDEN');
  }

  static notFound(message = 'Resource not found') {
    return new ApiError(404, message, undefined, 'NOT_FOUND');
  }

  static conflict(message = 'Request conflicts with current state') {
    return new ApiError(409, message, undefined, 'CONFLICT');
  }

  static unprocessable(message = 'Validation failed', errors?: FieldError[]) {
    return new ApiError(422, message, errors, 'VALIDATION_ERROR');
  }
}
