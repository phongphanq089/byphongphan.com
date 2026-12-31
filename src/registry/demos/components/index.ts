import type { ComponentType } from "react"

import { lazyWithRetry } from "@/shared/lib/client/lazy-with-retry"

export const BackgroundGradientCursorDemo = lazyWithRetry(() =>
  import("./background-gradient-cursor-demo").then((m) => ({
    default: m.BackgroundGradientCursorDemo,
  }))
)
export const BadgeDemo = lazyWithRetry(() =>
  import("./badge-demo").then((m) => ({ default: m.BadgeDemo }))
)
export const BorderGlowDemo = lazyWithRetry(() =>
  import("./border-glow-demo").then((m) => ({
    default: m.BorderGlowDemo,
  }))
)
export const BreadcrumbDemo = lazyWithRetry(() =>
  import("./breadcrumb-demo").then((m) => ({ default: m.BreadcrumbDemo }))
)
export const ButtonDemo = lazyWithRetry(() =>
  import("./button-demo").then((m) => ({ default: m.ButtonDemo }))
)
export const CardDemo = lazyWithRetry(() =>
  import("./card-demo").then((m) => ({ default: m.CardDemo }))
)
export const DialogDemo = lazyWithRetry(() =>
  import("./dialog-demo").then((m) => ({ default: m.DialogDemo }))
)
export const DrawerDemo = lazyWithRetry(() =>
  import("./drawer-demo").then((m) => ({ default: m.DrawerDemo }))
)
export const DropdownMenuDemo = lazyWithRetry(() =>
  import("./dropdown-menu-demo").then((m) => ({
    default: m.DropdownMenuDemo,
  }))
)
export const FieldDemo = lazyWithRetry(() =>
  import("./field-demo").then((m) => ({ default: m.FieldDemo }))
)
export const FileUploadDemo = lazyWithRetry(() =>
  import("./file-upload-demo").then((m) => ({ default: m.FileUploadDemo }))
)

export const InputDemo = lazyWithRetry(() =>
  import("./input-demo").then((m) => ({ default: m.InputDemo }))
)
export const InputGroupDemo = lazyWithRetry(() =>
  import("./input-group-demo").then((m) => ({ default: m.InputGroupDemo }))
)
export const CodeBlockDemo = lazyWithRetry(() =>
  import("./code-block-demo").then((m) => ({ default: m.CodeBlockDemo }))
)
export const ComboboxDemo = lazyWithRetry(() =>
  import("./combobox-demo").then((m) => ({ default: m.ComboboxDemo }))
)
export const CornerButtonDemo = lazyWithRetry(() =>
  import("./corner-button-demo").then((m) => ({ default: m.CornerButtonDemo }))
)
export const CradleTextDemo = lazyWithRetry(() =>
  import("./cradle-text-demo").then((m) => ({ default: m.CradleTextDemo }))
)
export const ElasticSliderDemo = lazyWithRetry(() =>
  import("./elastic-slider-demo").then((m) => ({
    default: m.ElasticSliderDemo,
  }))
)
export const FlipClockDemo = lazyWithRetry(() =>
  import("./time-scrubber-demo").then((m) => ({ default: m.TimeScrubberDemo }))
)
export const GlassButtonDemo = lazyWithRetry(() =>
  import("./glass-button-demo").then((m) => ({
    default: m.GlassButtonDemo,
  }))
)
export const GlassCheckboxDemo = lazyWithRetry(() =>
  import("./glass-checkbox-demo").then((m) => ({
    default: m.GlassCheckboxDemo,
  }))
)
export const GlassComboboxDemo = lazyWithRetry(() =>
  import("./glass-combobox-demo").then((m) => ({
    default: m.GlassComboboxDemo,
  }))
)
export const GlassDatePickerDemo = lazyWithRetry(() =>
  import("./glass-date-picker-demo").then((m) => ({
    default: m.GlassDatePickerDemo,
  }))
)
export const GlassDropdownMenuDemo = lazyWithRetry(() =>
  import("./glass-dropdown-menu-demo").then((m) => ({
    default: m.GlassDropdownMenuDemo,
  }))
)
export const GlassGroupDemo = lazyWithRetry(() =>
  import("./glass-group-demo").then((m) => ({
    default: m.GlassGroupDemo,
  }))
)
export const GlassPopoverDemo = lazyWithRetry(() =>
  import("./glass-popover-demo").then((m) => ({
    default: m.GlassPopoverDemo,
  }))
)
export const GlassRadioDemo = lazyWithRetry(() =>
  import("./glass-radio-demo").then((m) => ({
    default: m.GlassRadioDemo,
  }))
)
export const GlassSelectDemo = lazyWithRetry(() =>
  import("./glass-select-demo").then((m) => ({ default: m.GlassSelectDemo }))
)
export const GlassSliderDemo = lazyWithRetry(() =>
  import("./glass-slider-demo").then((m) => ({ default: m.GlassSliderDemo }))
)
export const GlassSwitchDemo = lazyWithRetry(() =>
  import("./glass-switch-demo").then((m) => ({ default: m.GlassSwitchDemo }))
)
export const GlassTabsDemo = lazyWithRetry(() =>
  import("./glass-tabs-demo").then((m) => ({ default: m.GlassTabsDemo }))
)
export const TimeScrubberDemo = lazyWithRetry(() =>
  import("./time-scrubber-demo").then((m) => ({ default: m.TimeScrubberDemo }))
)
export const LineNavDemo = lazyWithRetry(() =>
  import("./line-nav-demo").then((m) => ({ default: m.LineNavDemo }))
)
export const Letter3DSwapDemo = lazyWithRetry(() =>
  import("./letter-3d-swap-demo").then((m) => ({
    default: m.Letter3DSwapDemo,
  }))
)
export const MacOSToastDemo = lazyWithRetry(() =>
  import("./macos-toast-demo").then((m) => ({
    default: m.MacOSToastDemo,
  }))
)
export const RulerWheelDemo = lazyWithRetry(() =>
  import("./ruler-wheel-demo").then((m) => ({
    default: m.RulerWheelDemo,
  }))
)
export const OverflowRailDemo = lazyWithRetry(() =>
  import("./overflow-rail-demo").then((m) => ({
    default: m.OverflowRailDemo,
  }))
)
export const BrowserMockupDemo = lazyWithRetry(() =>
  import("./browser-mockup-demo").then((m) => ({
    default: m.BrowserMockupDemo,
  }))
)
export const TabletMockupDemo = lazyWithRetry(() =>
  import("./tablet-mockup-demo").then((m) => ({
    default: m.TabletMockupDemo,
  }))
)
export const MobileMockupDemo = lazyWithRetry(() =>
  import("./mobile-mockup-demo").then((m) => ({
    default: m.MobileMockupDemo,
  }))
)
export const MapDemo = lazyWithRetry(() =>
  import("./map-demo").then((m) => ({ default: m.MapDemo }))
)
export const MiddleTruncationDemo = lazyWithRetry(() =>
  import("./middle-truncation-demo").then((m) => ({
    default: m.MiddleTruncationDemo,
  }))
)
export const PluckedTextDemo = lazyWithRetry(() =>
  import("./plucked-text-demo").then((m) => ({
    default: m.PluckedTextDemo,
  }))
)
export const SelectDemo = lazyWithRetry(() =>
  import("./select-demo").then((m) => ({ default: m.SelectDemo }))
)
export const PopoverDemo = lazyWithRetry(() =>
  import("./popover-demo").then((m) => ({ default: m.PopoverDemo }))
)
export const SheetDemo = lazyWithRetry(() =>
  import("./sheet-demo").then((m) => ({ default: m.SheetDemo }))
)
export const TabsDemo = lazyWithRetry(() =>
  import("./tabs-demo").then((m) => ({ default: m.TabsDemo }))
)
export const TooltipDemo = lazyWithRetry(() =>
  import("./tooltip-demo").then((m) => ({ default: m.TooltipDemo }))
)
export const SlideToUnlockDemo = lazyWithRetry(() =>
  import("./slide-to-unlock-demo").then((m) => ({
    default: m.SlideToUnlockDemo,
  }))
)
export const ScrollAreaDemo = lazyWithRetry(() =>
  import("./scroll-area-demo").then((m) => ({
    default: m.ScrollAreaDemo,
  }))
)
export const ScrollIndicatorDemo = lazyWithRetry(() =>
  import("./scroll-indicator-demo").then((m) => ({
    default: m.ScrollIndicatorDemo,
  }))
)
export const SidebarToggleDemo = lazyWithRetry(() =>
  import("./sidebar-toggle-demo").then((m) => ({
    default: m.SidebarToggleDemo,
  }))
)
export const SpotlightCardDemo = lazyWithRetry(() =>
  import("./spotlight-card-demo").then((m) => ({
    default: m.SpotlightCardDemo,
  }))
)
export const SpotlightTextDemo = lazyWithRetry(() =>
  import("./spotlight-text-demo").then((m) => ({
    default: m.SpotlightTextDemo,
  }))
)
export const SwooshTextDemo = lazyWithRetry(() =>
  import("./swoosh-text-demo").then((m) => ({
    default: m.SwooshTextDemo,
  }))
)
export const TextHoverEffectDemo = lazyWithRetry(() =>
  import("./text-hover-effect-demo").then((m) => ({
    default: m.TextHoverEffectDemo,
  }))
)
export const TypingTextDemo = lazyWithRetry(() =>
  import("./typing-text-demo").then((m) => ({
    default: m.TypingTextDemo,
  }))
)
export const UnboxingBucketDemo = lazyWithRetry(() =>
  import("./unboxing-bucket-demo").then((m) => ({
    default: m.UnboxingBucketDemo,
  }))
)
export const UnderlineAnimationDemo = lazyWithRetry(() =>
  import("./underline-animation-demo").then((m) => ({
    default: m.UnderlineAnimationDemo,
  }))
)
export const UnderlineToBackgroundDemo = lazyWithRetry(() =>
  import("./underline-to-background-demo").then((m) => ({
    default: m.UnderlineToBackgroundDemo,
  }))
)

export const COMPONENT_DEMOS: Record<string, ComponentType> = {
  select: SelectDemo,
  "select-demo": SelectDemo,
  popover: PopoverDemo,
  "popover-demo": PopoverDemo,
  sheet: SheetDemo,
  "sheet-demo": SheetDemo,
  tabs: TabsDemo,
  "tabs-demo": TabsDemo,
  tooltip: TooltipDemo,
  "tooltip-demo": TooltipDemo,
  "glass-button": GlassButtonDemo,
  "glass-button-demo": GlassButtonDemo,
  "glass-checkbox": GlassCheckboxDemo,
  "glass-checkbox-demo": GlassCheckboxDemo,
  "glass-combobox": GlassComboboxDemo,
  "glass-combobox-demo": GlassComboboxDemo,
  "glass-date-picker": GlassDatePickerDemo,
  "glass-date-picker-demo": GlassDatePickerDemo,
  "glass-dropdown-menu": GlassDropdownMenuDemo,
  "glass-dropdown-menu-demo": GlassDropdownMenuDemo,
  "glass-group": GlassGroupDemo,
  "glass-group-demo": GlassGroupDemo,
  "glass-popover": GlassPopoverDemo,
  "glass-popover-demo": GlassPopoverDemo,
  "glass-radio": GlassRadioDemo,
  "glass-radio-demo": GlassRadioDemo,
  "glass-select": GlassSelectDemo,
  "glass-select-demo": GlassSelectDemo,
  "glass-slider": GlassSliderDemo,
  "glass-slider-demo": GlassSliderDemo,
  "glass-switch": GlassSwitchDemo,
  "glass-switch-demo": GlassSwitchDemo,
  "glass-tabs": GlassTabsDemo,
  "glass-tabs-demo": GlassTabsDemo,
  badge: BadgeDemo,
  "badge-demo": BadgeDemo,
  breadcrumb: BreadcrumbDemo,
  "breadcrumb-demo": BreadcrumbDemo,
  button: ButtonDemo,
  "button-demo": ButtonDemo,
  card: CardDemo,
  "card-demo": CardDemo,
  dialog: DialogDemo,
  "dialog-demo": DialogDemo,
  drawer: DrawerDemo,
  "drawer-demo": DrawerDemo,
  "dropdown-menu": DropdownMenuDemo,
  "dropdown-menu-demo": DropdownMenuDemo,
  field: FieldDemo,
  "field-demo": FieldDemo,
  "file-upload": FileUploadDemo,
  "file-upload-demo": FileUploadDemo,
  input: InputDemo,
  "input-demo": InputDemo,
  "input-group": InputGroupDemo,
  "input-group-demo": InputGroupDemo,
  "code-block": CodeBlockDemo,
  combobox: ComboboxDemo,
  "combobox-demo": ComboboxDemo,
  "unboxing-bucket": UnboxingBucketDemo,
  "underline-animation": UnderlineAnimationDemo,
  "underline-animation-demo": UnderlineAnimationDemo,
  "underline-to-background": UnderlineToBackgroundDemo,
  "underline-to-background-demo": UnderlineToBackgroundDemo,
  "flip-clock": TimeScrubberDemo,
  "time-scrubber": TimeScrubberDemo,
  "time-scrubber-demo": TimeScrubberDemo,
  "scroll-indicator": ScrollIndicatorDemo,
  "scroll-indicator-demo": ScrollIndicatorDemo,
  map: MapDemo,
  "text-hover-effect": TextHoverEffectDemo,
  "background-gradient-cursor": BackgroundGradientCursorDemo,
  "middle-truncation": MiddleTruncationDemo,
  "middle-truncation-demo": MiddleTruncationDemo,
  "line-nav": LineNavDemo,
  "line-nav-demo": LineNavDemo,
  "letter-3d-swap": Letter3DSwapDemo,
  "letter-3d-swap-demo": Letter3DSwapDemo,
  "typing-text": TypingTextDemo,
  "typing-text-demo": TypingTextDemo,
  "swoosh-text": SwooshTextDemo,
  "swoosh-text-demo": SwooshTextDemo,
  "plucked-text": PluckedTextDemo,
  "plucked-text-demo": PluckedTextDemo,
  "cradle-text": CradleTextDemo,
  "cradle-text-demo": CradleTextDemo,
  "elastic-slider": ElasticSliderDemo,
  "elastic-slider-demo": ElasticSliderDemo,
  "corner-button": CornerButtonDemo,
  "corner-button-demo": CornerButtonDemo,
  "sidebar-toggle": SidebarToggleDemo,
  "sidebar-toggle-demo": SidebarToggleDemo,
  "ruler-wheel": RulerWheelDemo,
  "ruler-wheel-demo": RulerWheelDemo,
  "overflow-rail": OverflowRailDemo,
  "overflow-rail-demo": OverflowRailDemo,
  "browser-mockup": BrowserMockupDemo,
  "browser-mockup-demo": BrowserMockupDemo,
  "tablet-mockup": TabletMockupDemo,
  "tablet-mockup-demo": TabletMockupDemo,
  "mobile-mockup": MobileMockupDemo,
  "mobile-mockup-demo": MobileMockupDemo,
  "slide-to-unlock": SlideToUnlockDemo,
  "slide-to-unlock-demo": SlideToUnlockDemo,
  "slide-to-confirm": SlideToUnlockDemo,
  "slide-to-confirm-demo": SlideToUnlockDemo,
  "spotlight-card": SpotlightCardDemo,
  "spotlight-card-demo": SpotlightCardDemo,
  "spotlight-text": SpotlightTextDemo,
  "spotlight-text-demo": SpotlightTextDemo,
  "border-glow": BorderGlowDemo,
  "border-glow-demo": BorderGlowDemo,
  "scroll-area": ScrollAreaDemo,
  "scroll-area-demo": ScrollAreaDemo,
  "macos-toast": MacOSToastDemo,
  "macos-toast-demo": MacOSToastDemo,
}
