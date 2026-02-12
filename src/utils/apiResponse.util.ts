import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: Record<string, string[]>;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

/**
 * Send a success response
 */
export function successResponse<T>(
  res: Response,
  data: T,
  message?: string,
  statusCode: number = 200,
): Response {
  const response: ApiResponse<T> = {
    success: true,
    data,
  };

  if (message) {
    response.message = message;
  }

  return res.status(statusCode).json(response);
}

/**
 * Send an error response
 */
export function errorResponse(
  res: Response,
  error: string,
  statusCode: number = 500,
  errors?: Record<string, string[]>,
): Response {
  const response: ApiResponse = {
    success: false,
    error,
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
}

/**
 * Send a paginated response
 */
export function paginatedResponse<T>(
  res: Response,
  data: T[],
  page: number,
  limit: number,
  total: number,
  message?: string,
): Response {
  const response: ApiResponse<T[]> = {
    success: true,
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };

  if (message) {
    response.message = message;
  }

  return res.status(200).json(response);
}

/**
 * Send a created response
 */
export function createdResponse<T>(
  res: Response,
  data: T,
  message: string = 'Resource created successfully',
): Response {
  return successResponse(res, data, message, 201);
}

/**
 * Send a no content response
 */
export function noContentResponse(res: Response): Response {
  return res.status(204).send();
}

/**
 * Send a not found response
 */
export function notFoundResponse(
  res: Response,
  resource: string = 'Resource',
): Response {
  return errorResponse(res, `${resource} not found`, 404);
}

/**
 * Send a bad request response
 */
export function badRequestResponse(
  res: Response,
  error: string = 'Bad request',
  errors?: Record<string, string[]>,
): Response {
  return errorResponse(res, error, 400, errors);
}

/**
 * Send an unauthorized response
 */
export function unauthorizedResponse(
  res: Response,
  error: string = 'Unauthorized',
): Response {
  return errorResponse(res, error, 401);
}

/**
 * Send a forbidden response
 */
export function forbiddenResponse(
  res: Response,
  error: string = 'Forbidden',
): Response {
  return errorResponse(res, error, 403);
}

/**
 * Send a conflict response
 */
export function conflictResponse(
  res: Response,
  error: string = 'Conflict',
): Response {
  return errorResponse(res, error, 409);
}

/**
 * Send an internal server error response
 */
export function serverErrorResponse(
  res: Response,
  error: string = 'Internal server error',
): Response {
  return errorResponse(res, error, 500);
}
