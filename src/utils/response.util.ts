/**
 * Response Utility Functions
 *
 * Helper functions for standardizing API responses
 */

import { PaginatedResponse, PaginatedMeta } from '../interfaces/PaginatedResponse';
import { Response } from 'express';

/**
 * Send a paginated response with metadata
 */
export function sendPaginatedResponse<T>(
  res: Response,
  data: T[],
  meta: PaginatedMeta,
): void {
  const response: PaginatedResponse<T> = {
    success: true,
    data,
    meta,
  };
  res.json(response);
}

/**
 * Send a success response with data
 */
export function sendSuccessResponse<T>(res: Response, data: T): void {
  res.json({
    success: true,
    data,
  });
}

/**
 * Send a success response without data
 */
export function sendSuccessNoData(res: Response, message?: string): void {
  res.json({
    success: true,
    message: message || 'Operation successful',
  });
}

/**
 * Create pagination metadata from count and params
 */
export function createPaginationMeta(
  page: number,
  limit: number,
  total: number,
): PaginatedMeta {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

/**
 * Parse pagination params from request query
 */
export function parsePaginationParams(query: any): { page: number; limit: number } {
  const page = Math.max(1, parseInt(query.page as string) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(query.limit as string) || 10));
  return { page, limit };
}
