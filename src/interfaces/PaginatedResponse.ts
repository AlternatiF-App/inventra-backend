/**
 * Paginated Response Interface
 *
 * Standard response format for all GET endpoints that return lists
 */

export interface PaginatedMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta?: PaginatedMeta;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}
