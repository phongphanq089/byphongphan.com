import { createContext, useContext } from "react"

import type { OverflowRailContextValue } from "./types"

export const OverflowRailContext =
  createContext<OverflowRailContextValue | null>(null)

/**
 * Access the nearest `<OverflowRail />` context state and navigation helpers.
 */
export function useOverflowRail(): OverflowRailContextValue {
  const ctx = useContext(OverflowRailContext)
  if (!ctx) {
    throw new Error(
      "OverflowRail sub-components must be rendered inside <OverflowRail />."
    )
  }
  return ctx
}
