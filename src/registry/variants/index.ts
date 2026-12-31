import type { ComponentVariant } from "@/features/component-ui/types"

import { BACKGROUND_GRADIENT_CURSOR_VARIANTS } from "./background-gradient-cursor-variants"
import { CARD_VARIANTS } from "./card-variants"
import { CODE_BLOCK_VARIANTS } from "./code-block-variants"
import { FIELD_VARIANTS } from "./field-variants"
import { FILE_UPLOAD_VARIANTS } from "./file-upload-variants"
import { LINE_NAV_VARIANTS } from "./line-nav-variants"
import { MAP_VARIANTS } from "./map-variants"
import { OVERFLOW_RAIL_VARIANTS } from "./overflow-rail-variants"
import { RULER_WHEEL_VARIANTS } from "./ruler-wheel-variants"
import { SCROLL_AREA_VARIANTS } from "./scroll-area-variants"

export * from "./background-gradient-cursor-variants"
export * from "./card-variants"
export * from "./code-block-variants"
export * from "./field-variants"
export * from "./file-upload-variants"
export * from "./line-nav-variants"
export * from "./map-variants"
export * from "./overflow-rail-variants"
export * from "./ruler-wheel-variants"
export * from "./scroll-area-variants"

export const ALL_VARIANTS: ComponentVariant[] = [
  ...BACKGROUND_GRADIENT_CURSOR_VARIANTS,
  ...CARD_VARIANTS,
  ...CODE_BLOCK_VARIANTS,
  ...FIELD_VARIANTS,
  ...FILE_UPLOAD_VARIANTS,
  ...LINE_NAV_VARIANTS,
  ...MAP_VARIANTS,
  ...OVERFLOW_RAIL_VARIANTS,
  ...RULER_WHEEL_VARIANTS,
  ...SCROLL_AREA_VARIANTS,
]

export const VARIANTS_MAP = new Map<string, ComponentVariant>(
  ALL_VARIANTS.map((v) => [v.id, v])
)

/**
 * Grouped variants by component name (e.g. "card", "code-block", "field", "map")
 */
export const COMPONENT_VARIANTS: Record<string, ComponentVariant[]> = {
  "background-gradient-cursor": BACKGROUND_GRADIENT_CURSOR_VARIANTS,
  card: CARD_VARIANTS,
  "code-block": CODE_BLOCK_VARIANTS,
  field: FIELD_VARIANTS,
  "file-upload": FILE_UPLOAD_VARIANTS,
  "line-nav": LINE_NAV_VARIANTS,
  map: MAP_VARIANTS,
  "overflow-rail": OVERFLOW_RAIL_VARIANTS,
  "ruler-wheel": RULER_WHEEL_VARIANTS,
  "scroll-area": SCROLL_AREA_VARIANTS,
}
