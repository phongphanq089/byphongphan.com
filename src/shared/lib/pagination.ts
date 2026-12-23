import { z } from "zod"

export const DEFAULT_ADMIN_PAGE_SIZE = 15
export const ADMIN_PAGE_SIZES = [5, 10, 15, 20, 50] as const

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export const paginationInputSchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(DEFAULT_ADMIN_PAGE_SIZE),
})

export type PaginationInput = z.infer<typeof paginationInputSchema>

export function computePaginationOffset(
  page: number,
  pageSize: number
): {
  safePage: number
  safePageSize: number
  offset: number
} {
  const safePageSize = Math.max(1, Math.min(100, Math.floor(pageSize)))
  const safePage = Math.max(1, Math.floor(page))
  return {
    safePage,
    safePageSize,
    offset: (safePage - 1) * safePageSize,
  }
}

export function buildPaginationMeta(
  page: number,
  pageSize: number,
  total: number
): PaginationMeta {
  const safePageSize = Math.max(1, pageSize)
  const safeTotal = Math.max(0, total)
  const totalPages = Math.max(1, Math.ceil(safeTotal / safePageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  return {
    page: safePage,
    pageSize: safePageSize,
    total: safeTotal,
    totalPages,
  }
}
