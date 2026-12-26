import { useSyncExternalStore } from "react"

const emptySubscribe = () => () => {}

function detectMac(): boolean {
  if (typeof navigator === "undefined") return false
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string }
  }
  const platform =
    nav.userAgentData?.platform ?? navigator.platform ?? navigator.userAgent
  return /mac|iphone|ipad|ipod/i.test(platform)
}

/**
 * Returns true when running on an Apple platform (macOS/iOS/iPadOS) on the client.
 * Uses `useSyncExternalStore` to stay SSR/hydration-safe without setState-in-effect.
 */
export function useIsMac(): boolean {
  return useSyncExternalStore(emptySubscribe, detectMac, () => false)
}
