import type { PaginationQuery } from '../types/index.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export function getPaginationParams(query: PaginationQuery): {
  page: number;
  limit: number;
  skip: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
} {
  const page = Math.max(1, Number(query.page) || DEFAULT_PAGE);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number(query.limit) || DEFAULT_LIMIT));
  const skip = (page - 1) * limit;
  const sortOrder = query.sortOrder === 'desc' ? 'desc' : 'asc';
  const sortBy = query.sortBy ?? 'createdAt';

  return { page, limit, skip, sortBy, sortOrder };
}

export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number
): { total: number; totalPages: number; hasMore: boolean } {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    totalPages,
    hasMore: page < totalPages,
  };
}
