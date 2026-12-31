import type React from "react"
import { BackgroundGradientCursorSchematic } from "./background-gradient-cursor-schematic"
import { BadgeSchematic } from "./badge-schematic"
import { BorderGlowSchematic } from "./border-glow-schematic"
import { BreadcrumbSchematic } from "./breadcrumb-schematic"
import { BrowserMockupSchematic } from "./browser-mockup-schematic"
import { ButtonSchematic } from "./button-schematic"
import { CardSchematic } from "./card-schematic"
import { CodeBlockSchematic } from "./code-block-schematic"
import { ComboboxSchematic } from "./combobox-schematic"
import { CornerButtonSchematic } from "./corner-button-schematic"
import { CradleTextSchematic } from "./cradle-text-schematic"
import { DialogSchematic } from "./dialog-schematic"
import { DropdownMenuSchematic } from "./dropdown-menu-schematic"
import { Letter3DSwapSchematic } from "./letter-3d-swap-schematic"
import { LineNavSchematic } from "./line-nav-schematic"
import { MacOSToastSchematic } from "./macos-toast-schematic"
import { OverflowRailSchematic } from "./overflow-rail-schematic"
import { RulerWheelSchematic } from "./ruler-wheel-schematic"
import { MapSchematic } from "./map-schematic"
import { MiddleTruncationSchematic } from "./middle-truncation-schematic"
import { MobileMockupSchematic } from "./mobile-mockup-schematic"
import { PluckedTextSchematic } from "./plucked-text-schematic"
import { PopoverSchematic } from "./popover-schematic"
import { ScrollAreaSchematic } from "./scroll-area-schematic"
import { DrawerSchematic } from "./drawer-schematic"
import { ElasticSliderSchematic } from "./elastic-slider-schematic"
import { SheetSchematic } from "./sheet-schematic"
import { SidebarToggleSchematic } from "./sidebar-toggle-schematic"
import { TabsSchematic } from "./tabs-schematic"
import { TabletMockupSchematic } from "./tablet-mockup-schematic"
import { TooltipSchematic } from "./tooltip-schematic"
import { InputGroupSchematic } from "./input-group-schematic"
import { InputSchematic } from "./input-schematic"
import { FieldSchematic } from "./field-schematic"
import { FileUploadSchematic } from "./file-upload-schematic"
import { GlassButtonSchematic } from "./glass-button-schematic"
import { GlassCheckboxSchematic } from "./glass-checkbox-schematic"
import { GlassComboboxSchematic } from "./glass-combobox-schematic"
import { GlassDatePickerSchematic } from "./glass-date-picker-schematic"
import { GlassDropdownMenuSchematic } from "./glass-dropdown-menu-schematic"
import { GlassGroupSchematic } from "./glass-group-schematic"
import { GlassPopoverSchematic } from "./glass-popover-schematic"
import { GlassRadioSchematic } from "./glass-radio-schematic"
import { GlassSelectSchematic } from "./glass-select-schematic"
import { GlassSliderSchematic } from "./glass-slider-schematic"
import { GlassSwitchSchematic } from "./glass-switch-schematic"
import { GlassTabsSchematic } from "./glass-tabs-schematic"
import { SelectSchematic } from "./select-schematic"
import { SlideToUnlockSchematic } from "./slide-to-unlock-schematic"
import { SpotlightCardSchematic } from "./spotlight-card-schematic"
import { SpotlightTextSchematic } from "./spotlight-text-schematic"
import { SwooshTextSchematic } from "./swoosh-text-schematic"
import { TextHoverEffectSchematic } from "./text-hover-effect-schematic"
import { TimeScrubberSchematic } from "./time-scrubber-schematic"
import { TypingTextSchematic } from "./typing-text-schematic"
import { ScrollIndicatorSchematic } from "./scroll-indicator-schematic"
import { UnderlineAnimationSchematic } from "./underline-animation-schematic"
import { UnderlineToBackgroundSchematic } from "./underline-to-background-schematic"
import { UnboxingBucketSchematic } from "./unboxing-bucket-schematic"

export * from "./background-gradient-cursor-schematic"
export * from "./badge-schematic"
export * from "./border-glow-schematic"
export * from "./breadcrumb-schematic"
export * from "./browser-mockup-schematic"
export * from "./button-schematic"
export * from "./card-schematic"
export * from "./code-block-schematic"
export * from "./combobox-schematic"
export * from "./corner-button-schematic"
export * from "./cradle-text-schematic"
export * from "./dialog-schematic"
export * from "./dropdown-menu-schematic"
export * from "./time-scrubber-schematic"
export { TimeScrubberSchematic as FlipClockSchematic } from "./time-scrubber-schematic"
export * from "./line-nav-schematic"
export * from "./macos-toast-schematic"
export * from "./overflow-rail-schematic"
export * from "./ruler-wheel-schematic"
export * from "./map-schematic"
export * from "./middle-truncation-schematic"
export * from "./mobile-mockup-schematic"
export * from "./plucked-text-schematic"
export * from "./popover-schematic"
export * from "./scroll-area-schematic"
export * from "./sheet-schematic"
export * from "./sidebar-toggle-schematic"
export * from "./tabs-schematic"
export * from "./tablet-mockup-schematic"
export * from "./tooltip-schematic"
export * from "./input-group-schematic"
export * from "./input-schematic"
export * from "./field-schematic"
export * from "./file-upload-schematic"
export * from "./drawer-schematic"
export * from "./elastic-slider-schematic"
export * from "./glass-button-schematic"
export * from "./glass-checkbox-schematic"
export * from "./glass-combobox-schematic"
export * from "./glass-date-picker-schematic"
export * from "./glass-dropdown-menu-schematic"
export * from "./glass-group-schematic"
export * from "./glass-popover-schematic"
export * from "./glass-radio-schematic"
export * from "./glass-select-schematic"
export * from "./glass-slider-schematic"
export * from "./glass-switch-schematic"
export * from "./glass-tabs-schematic"
export * from "./glass-select-schematic"
export * from "./letter-3d-swap-schematic"
export * from "./select-schematic"
export * from "./slide-to-unlock-schematic"
export * from "./spotlight-card-schematic"
export * from "./spotlight-text-schematic"
export * from "./swoosh-text-schematic"
export * from "./text-hover-effect-schematic"
export * from "./time-scrubber-schematic"
export * from "./typing-text-schematic"
export * from "./scroll-indicator-schematic"
export * from "./underline-animation-schematic"
export * from "./underline-to-background-schematic"
export * from "./unboxing-bucket-schematic"

export function DefaultComponentSchematic() {
  return (
    <div className="flex h-24 w-full max-w-[200px] items-center justify-center rounded-lg border border-dashed border-border/70 bg-muted/20 select-none">
      <span className="font-mono text-[10px] text-muted-foreground">
        Preview
      </span>
    </div>
  )
}

export const COMPONENT_SCHEMATICS_MAP: Record<string, React.ComponentType> = {
  select: SelectSchematic,
  sheet: SheetSchematic,
  tabs: TabsSchematic,
  tooltip: TooltipSchematic,
  popover: PopoverSchematic,
  "glass-select": GlassSelectSchematic,
  "glass-dropdown-menu": GlassDropdownMenuSchematic,
  "glass-popover": GlassPopoverSchematic,
  "glass-button": GlassButtonSchematic,
  "glass-slider": GlassSliderSchematic,
  "glass-combobox": GlassComboboxSchematic,
  "glass-date-picker": GlassDatePickerSchematic,
  "glass-checkbox": GlassCheckboxSchematic,
  "glass-radio": GlassRadioSchematic,
  "glass-switch": GlassSwitchSchematic,
  "glass-tabs": GlassTabsSchematic,
  "glass-group": GlassGroupSchematic,
  badge: BadgeSchematic,
  breadcrumb: BreadcrumbSchematic,
  button: ButtonSchematic,
  card: CardSchematic,
  combobox: ComboboxSchematic,
  dialog: DialogSchematic,
  "dropdown-menu": DropdownMenuSchematic,
  field: FieldSchematic,
  "file-upload": FileUploadSchematic,
  input: InputSchematic,
  "input-group": InputGroupSchematic,
  "unboxing-bucket": UnboxingBucketSchematic,
  "code-block": CodeBlockSchematic,
  "flip-clock": TimeScrubberSchematic,
  "time-scrubber": TimeScrubberSchematic,
  "scroll-indicator": ScrollIndicatorSchematic,
  map: MapSchematic,
  "text-hover-effect": TextHoverEffectSchematic,
  "background-gradient-cursor": BackgroundGradientCursorSchematic,
  "middle-truncation": MiddleTruncationSchematic,
  "line-nav": LineNavSchematic,
  "spotlight-card": SpotlightCardSchematic,
  "spotlight-text": SpotlightTextSchematic,
  "border-glow": BorderGlowSchematic,
  "scroll-area": ScrollAreaSchematic,
  drawer: DrawerSchematic,
  "underline-to-background": UnderlineToBackgroundSchematic,
  "underline-animation": UnderlineAnimationSchematic,
  "letter-3d-swap": Letter3DSwapSchematic,
  "typing-text": TypingTextSchematic,
  "swoosh-text": SwooshTextSchematic,
  "plucked-text": PluckedTextSchematic,
  "cradle-text": CradleTextSchematic,
  "elastic-slider": ElasticSliderSchematic,
  "corner-button": CornerButtonSchematic,
  "sidebar-toggle": SidebarToggleSchematic,
  "slide-to-unlock": SlideToUnlockSchematic,
  "macos-toast": MacOSToastSchematic,
  "ruler-wheel": RulerWheelSchematic,
  "overflow-rail": OverflowRailSchematic,
  "browser-mockup": BrowserMockupSchematic,
  "tablet-mockup": TabletMockupSchematic,
  "mobile-mockup": MobileMockupSchematic,
}

export function RenderComponentSchematic({ type }: { type?: string }) {
  if (!type) return <DefaultComponentSchematic />
  const Component = COMPONENT_SCHEMATICS_MAP[type]
  if (!Component) return <DefaultComponentSchematic />
  return <Component />
}
