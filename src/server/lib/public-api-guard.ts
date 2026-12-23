export const PUBLIC_API_CACHE_HEADERS = {
  "Cache-Control":
    "public, max-age=60, s-maxage=300, stale-while-revalidate=600",
  "X-Content-Type-Options": "nosniff",
} as const

interface RateLimitEntry {
  count: number
  resetAt: number
}

const DEFAULT_LIMIT = 60
const DEFAULT_WINDOW_MS = 60_000
const MAX_STORE_SIZE = 2000

const rateLimitStore = new Map<string, RateLimitEntry>()

function getClientIp(request: Request): string {
  const netlifyIp = request.headers.get("x-nf-client-connection-ip")?.trim()
  if (netlifyIp) return netlifyIp

  const cfIp = request.headers.get("cf-connecting-ip")?.trim()
  if (cfIp) return cfIp

  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim()
    if (first) return first
  }

  const realIp = request.headers.get("x-real-ip")?.trim()
  if (realIp) return realIp

  return "unknown"
}

function pruneExpiredEntries(now: number) {
  if (rateLimitStore.size <= MAX_STORE_SIZE) return
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(key)
    }
  }
  // If still over cap after purging expired entries, clear oldest keys
  if (rateLimitStore.size > MAX_STORE_SIZE) {
    const excess = rateLimitStore.size - MAX_STORE_SIZE
    let removed = 0
    for (const key of rateLimitStore.keys()) {
      rateLimitStore.delete(key)
      removed += 1
      if (removed >= excess) break
    }
  }
}

export function enforcePublicApiRateLimit(
  request: Request,
  options?: {
    limit?: number
    windowMs?: number
    bucket?: string
  }
): Response | null {
  const limit = options?.limit ?? DEFAULT_LIMIT
  const windowMs = options?.windowMs ?? DEFAULT_WINDOW_MS
  const bucket = options?.bucket ?? "public-api"
  const now = Date.now()

  pruneExpiredEntries(now)

  const ip = getClientIp(request)
  const key = `${bucket}:${ip}`
  const existing = rateLimitStore.get(key)

  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs })
    return null
  }

  existing.count += 1

  if (existing.count > limit) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000)
    )
    return Response.json(
      { error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfterSec),
          "X-RateLimit-Limit": String(limit),
          "X-RateLimit-Remaining": "0",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      }
    )
  }

  return null
}
