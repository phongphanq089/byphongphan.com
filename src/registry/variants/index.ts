import type { ComponentVariant } from "@/features/component-ui/types"

import { BACKGROUND_GRADIENT_CURSOR_VARIANTS } from "./background-gradient-cursor-variants"
import { BADGE_VARIANTS } from "./badge-variants"
import { CARD_VARIANTS } from "./card-variants"
import { CODE_BLOCK_VARIANTS } from "./code-block-variants"
import { COMBOBOX_VARIANTS } from "./combobox-variants"
import { CORNER_BUTTON_VARIANTS } from "./corner-button-variants"
import { CRADLE_TEXT_VARIANTS } from "./cradle-text-variants"
import { DRAWER_VARIANTS } from "./drawer-variants"
import { ELASTIC_SLIDER_VARIANTS } from "./elastic-slider-variants"
import { FILE_UPLOAD_VARIANTS } from "./file-upload-variants"
import { GLASS_BUTTON_VARIANTS } from "./glass-button-variants"
import { GLASS_CHECKBOX_VARIANTS } from "./glass-checkbox-variants"
import { GLASS_COMBOBOX_VARIANTS } from "./glass-combobox-variants"
import { GLASS_DATE_PICKER_VARIANTS } from "./glass-date-picker-variants"
import { GLASS_DROPDOWN_MENU_VARIANTS } from "./glass-dropdown-menu-variants"
import { GLASS_GROUP_VARIANTS } from "./glass-group-variants"
import { GLASS_POPOVER_VARIANTS } from "./glass-popover-variants"
import { GLASS_RADIO_VARIANTS } from "./glass-radio-variants"
import { GLASS_SELECT_VARIANTS } from "./glass-select-variants"
import { GLASS_SLIDER_VARIANTS } from "./glass-slider-variants"
import { GLASS_SWITCH_VARIANTS } from "./glass-switch-variants"
import { GLASS_TABS_VARIANTS } from "./glass-tabs-variants"
import { LETTER_3D_SWAP_VARIANTS } from "./letter-3d-swap-variants"
import { LINE_NAV_VARIANTS } from "./line-nav-variants"
import { MAP_VARIANTS } from "./map-variants"
import { MIDDLE_TRUNCATION_VARIANTS } from "./middle-truncation-variants"
import { PLUCKED_TEXT_VARIANTS } from "./plucked-text-variants"
import { RULER_WHEEL_VARIANTS } from "./ruler-wheel-variants"
import { SCROLL_AREA_VARIANTS } from "./scroll-area-variants"
import { SELECT_VARIANTS } from "./select-variants"
import { SHEET_VARIANTS } from "./sheet-variants"
import { SLIDE_TO_UNLOCK_VARIANTS } from "./slide-to-unlock-variants"
import { SWOOSH_TEXT_VARIANTS } from "./swoosh-text-variants"
import { TEXT_HOVER_EFFECT_VARIANTS } from "./text-hover-effect-variants"
import { TYPING_TEXT_VARIANTS } from "./typing-text-variants"
import { UNDERLINE_ANIMATION_VARIANTS } from "./underline-animation-variants"
import { UNDERLINE_TO_BACKGROUND_VARIANTS } from "./underline-to-background-variants"
import { FIELD_VARIANTS } from "./field-variants"

export * from "./background-gradient-cursor-variants"
export * from "./badge-variants"
export * from "./card-variants"
export * from "./code-block-variants"
export * from "./combobox-variants"
export * from "./corner-button-variants"
export * from "./cradle-text-variants"
export * from "./drawer-variants"
export * from "./elastic-slider-variants"
export * from "./file-upload-variants"
export * from "./glass-button-variants"
export * from "./glass-checkbox-variants"
export * from "./glass-combobox-variants"
export * from "./glass-date-picker-variants"
export * from "./glass-dropdown-menu-variants"
export * from "./glass-group-variants"
export * from "./glass-popover-variants"
export * from "./glass-radio-variants"
export * from "./glass-select-variants"
export * from "./glass-slider-variants"
export * from "./glass-switch-variants"
export * from "./glass-tabs-variants"
export * from "./letter-3d-swap-variants"
export * from "./line-nav-variants"
export * from "./map-variants"
export * from "./middle-truncation-variants"
export * from "./plucked-text-variants"
export * from "./ruler-wheel-variants"
export * from "./scroll-area-variants"
export * from "./select-variants"
export * from "./sheet-variants"
export * from "./slide-to-unlock-variants"
export * from "./swoosh-text-variants"
export * from "./text-hover-effect-variants"
export * from "./typing-text-variants"
export * from "./underline-animation-variants"
export * from "./underline-to-background-variants"
export * from "./field-variants"

export const ALL_VARIANTS: ComponentVariant[] = [
  ...SELECT_VARIANTS,
  ...SHEET_VARIANTS,
  ...CORNER_BUTTON_VARIANTS,
  ...SLIDE_TO_UNLOCK_VARIANTS,
  ...SWOOSH_TEXT_VARIANTS,
  ...PLUCKED_TEXT_VARIANTS,
  ...CRADLE_TEXT_VARIANTS,
  ...ELASTIC_SLIDER_VARIANTS,
  ...BADGE_VARIANTS,
  ...CARD_VARIANTS,
  ...CODE_BLOCK_VARIANTS,
  ...COMBOBOX_VARIANTS,
  ...MAP_VARIANTS,
  ...TEXT_HOVER_EFFECT_VARIANTS,
  ...LETTER_3D_SWAP_VARIANTS,
  ...TYPING_TEXT_VARIANTS,
  ...UNDERLINE_ANIMATION_VARIANTS,
  ...UNDERLINE_TO_BACKGROUND_VARIANTS,
  ...BACKGROUND_GRADIENT_CURSOR_VARIANTS,
  ...MIDDLE_TRUNCATION_VARIANTS,
  ...LINE_NAV_VARIANTS,
  ...RULER_WHEEL_VARIANTS,
  ...SCROLL_AREA_VARIANTS,
  ...DRAWER_VARIANTS,
  ...GLASS_BUTTON_VARIANTS,
  ...GLASS_CHECKBOX_VARIANTS,
  ...GLASS_COMBOBOX_VARIANTS,
  ...GLASS_DATE_PICKER_VARIANTS,
  ...GLASS_DROPDOWN_MENU_VARIANTS,
  ...GLASS_GROUP_VARIANTS,
  ...GLASS_POPOVER_VARIANTS,
  ...GLASS_RADIO_VARIANTS,
  ...GLASS_SELECT_VARIANTS,
  ...GLASS_SLIDER_VARIANTS,
  ...GLASS_SWITCH_VARIANTS,
  ...GLASS_TABS_VARIANTS,
  // ===== form field variants =====
  ...FIELD_VARIANTS,
  ...FILE_UPLOAD_VARIANTS,
]

export const VARIANTS_MAP = new Map<string, ComponentVariant>(
  ALL_VARIANTS.map((v) => [v.id, v])
)

/**
 * Grouped variants by component name (e.g. "select", "card", "code-block", "map", "text-hover-effect")
 */
export const COMPONENT_VARIANTS: Record<string, ComponentVariant[]> = {
  select: SELECT_VARIANTS,
  sheet: SHEET_VARIANTS,
  "corner-button": CORNER_BUTTON_VARIANTS,
  "slide-to-unlock": SLIDE_TO_UNLOCK_VARIANTS,
  badge: BADGE_VARIANTS,
  "elastic-slider": ELASTIC_SLIDER_VARIANTS,
  "swoosh-text": SWOOSH_TEXT_VARIANTS,
  "plucked-text": PLUCKED_TEXT_VARIANTS,
  "cradle-text": CRADLE_TEXT_VARIANTS,
  card: CARD_VARIANTS,
  "code-block": CODE_BLOCK_VARIANTS,
  combobox: COMBOBOX_VARIANTS,
  map: MAP_VARIANTS,
  "text-hover-effect": TEXT_HOVER_EFFECT_VARIANTS,
  "letter-3d-swap": LETTER_3D_SWAP_VARIANTS,
  "typing-text": TYPING_TEXT_VARIANTS,
  "underline-animation": UNDERLINE_ANIMATION_VARIANTS,
  "underline-to-background": UNDERLINE_TO_BACKGROUND_VARIANTS,
  "background-gradient-cursor": BACKGROUND_GRADIENT_CURSOR_VARIANTS,
  "middle-truncation": MIDDLE_TRUNCATION_VARIANTS,
  "line-nav": LINE_NAV_VARIANTS,
  "ruler-wheel": RULER_WHEEL_VARIANTS,
  "scroll-area": SCROLL_AREA_VARIANTS,
  drawer: DRAWER_VARIANTS,
  "glass-button": GLASS_BUTTON_VARIANTS,
  "glass-checkbox": GLASS_CHECKBOX_VARIANTS,
  "glass-combobox": GLASS_COMBOBOX_VARIANTS,
  "glass-date-picker": GLASS_DATE_PICKER_VARIANTS,
  "glass-dropdown-menu": GLASS_DROPDOWN_MENU_VARIANTS,
  "glass-group": GLASS_GROUP_VARIANTS,
  "glass-popover": GLASS_POPOVER_VARIANTS,
  "glass-radio": GLASS_RADIO_VARIANTS,
  "glass-select": GLASS_SELECT_VARIANTS,
  "glass-slider": GLASS_SLIDER_VARIANTS,
  "glass-switch": GLASS_SWITCH_VARIANTS,
  "glass-tabs": GLASS_TABS_VARIANTS,
  // ===== form field variants =====
  field: FIELD_VARIANTS,
  "file-upload": FILE_UPLOAD_VARIANTS,
}
