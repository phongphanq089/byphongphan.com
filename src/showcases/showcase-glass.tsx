import { GlassButtonDemo } from "@/registry/demos/components/glass-button-demo"
import { GlassCheckboxDemo } from "@/registry/demos/components/glass-checkbox-demo"
import { GlassComboboxDemo } from "@/registry/demos/components/glass-combobox-demo"
import { GlassDatePickerDemo } from "@/registry/demos/components/glass-date-picker-demo"
import { GlassDropdownMenuDemo } from "@/registry/demos/components/glass-dropdown-menu-demo"
import { GlassGroupDemo } from "@/registry/demos/components/glass-group-demo"
import { GlassPopoverDemo } from "@/registry/demos/components/glass-popover-demo"
import { GlassRadioDemo } from "@/registry/demos/components/glass-radio-demo"
import { GlassSelectDemo } from "@/registry/demos/components/glass-select-demo"
import { GlassSliderDemo } from "@/registry/demos/components/glass-slider-demo"
import { GlassSwitchDemo } from "@/registry/demos/components/glass-switch-demo"
import { GlassTabsDemo } from "@/registry/demos/components/glass-tabs-demo"
import {
  GlassButtonSizes,
  GlassButtonTinted,
} from "@/registry/variants/glass-button-variants"
import {
  GlassCheckboxIndeterminate,
  GlassCheckboxShapesSizes,
} from "@/registry/variants/glass-checkbox-variants"
import {
  GlassComboboxMorph,
  GlassComboboxMultiple,
} from "@/registry/variants/glass-combobox-variants"
import {
  GlassDatePickerDropdown,
  GlassDatePickerPresets,
  GlassDatePickerRange,
} from "@/registry/variants/glass-date-picker-variants"
import {
  GlassDropdownMenuGrow,
  GlassDropdownMenuMorph,
} from "@/registry/variants/glass-dropdown-menu-variants"
import {
  GlassGroupClear,
  GlassGroupVertical,
} from "@/registry/variants/glass-group-variants"
import {
  GlassPopoverMorphEdge,
  GlassPopoverStretch,
} from "@/registry/variants/glass-popover-variants"
import {
  GlassRadioHorizontal,
  GlassRadioSizesColors,
} from "@/registry/variants/glass-radio-variants"
import {
  GlassSelectGrow,
  GlassSelectMorph,
} from "@/registry/variants/glass-select-variants"
import {
  GlassSliderClearRest,
  GlassSliderSizes,
} from "@/registry/variants/glass-slider-variants"
import {
  GlassSwitchLeftLabel,
  GlassSwitchSizesColors,
} from "@/registry/variants/glass-switch-variants"
import {
  GlassTabsUnderline,
  GlassTabsVertical,
} from "@/registry/variants/glass-tabs-variants"

const CELL = "flex items-center justify-center [&>div]:min-h-0 [&>div]:p-1"

export function ShowcaseGlass() {
  return (
    <div className="relative min-h-screen w-full px-6 py-12">
      {/* Full-screen scenic backdrop images (Light & Dark) */}
      <img
        src="/images/showcase-backdrop-light.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 size-full object-cover select-none dark:hidden"
      />
      <img
        src="/images/showcase-backdrop.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden size-full object-cover select-none dark:block"
      />

      {/* All Glass demos & variations in a clean 4-column grid */}
      <div className="relative z-1 mx-auto grid w-full max-w-[1500px] grid-cols-1 items-center gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* Glass Group */}
        <div className={`${CELL} sm:col-span-2`}>
          <GlassGroupDemo />
        </div>
        <div className={CELL}>
          <GlassGroupClear />
        </div>
        <div className={CELL}>
          <GlassGroupVertical />
        </div>

        {/* Glass Tabs */}
        <div className={`${CELL} sm:col-span-2`}>
          <GlassTabsDemo />
        </div>
        <div className={CELL}>
          <GlassTabsUnderline />
        </div>
        <div className={CELL}>
          <GlassTabsVertical />
        </div>

        {/* Glass Button & Popover */}
        <div className={CELL}>
          <GlassButtonDemo />
        </div>
        <div className={CELL}>
          <GlassButtonTinted />
        </div>
        <div className={CELL}>
          <GlassButtonSizes />
        </div>
        <div className={CELL}>
          <GlassPopoverDemo />
        </div>

        <div className={CELL}>
          <GlassPopoverMorphEdge />
        </div>
        <div className={CELL}>
          <GlassPopoverStretch />
        </div>
        <div className={CELL}>
          <GlassSelectDemo />
        </div>
        <div className={CELL}>
          <GlassSelectMorph />
        </div>

        {/* Glass Select & Dropdown Menu */}
        <div className={CELL}>
          <GlassSelectGrow />
        </div>
        <div className={CELL}>
          <GlassDropdownMenuDemo />
        </div>
        <div className={CELL}>
          <GlassDropdownMenuMorph />
        </div>
        <div className={CELL}>
          <GlassDropdownMenuGrow />
        </div>

        {/* Glass Combobox & Date Picker */}
        <div className={CELL}>
          <GlassComboboxDemo />
        </div>
        <div className={CELL}>
          <GlassComboboxMorph />
        </div>
        <div className={CELL}>
          <GlassComboboxMultiple />
        </div>
        <div className={CELL}>
          <GlassDatePickerDemo />
        </div>

        <div className={CELL}>
          <GlassDatePickerDropdown />
        </div>
        <div className={CELL}>
          <GlassDatePickerPresets />
        </div>
        <div className={`${CELL} sm:col-span-2`}>
          <GlassDatePickerRange />
        </div>

        {/* Glass Slider & Switch */}
        <div className={CELL}>
          <GlassSliderDemo />
        </div>
        <div className={CELL}>
          <GlassSliderClearRest />
        </div>
        <div className={CELL}>
          <GlassSliderSizes />
        </div>
        <div className={CELL}>
          <GlassSwitchDemo />
        </div>

        <div className={CELL}>
          <GlassSwitchSizesColors />
        </div>
        <div className={CELL}>
          <GlassSwitchLeftLabel />
        </div>
        <div className={CELL}>
          <GlassCheckboxDemo />
        </div>
        <div className={CELL}>
          <GlassCheckboxShapesSizes />
        </div>

        {/* Glass Checkbox & Radio */}
        <div className={CELL}>
          <GlassCheckboxIndeterminate />
        </div>
        <div className={CELL}>
          <GlassRadioDemo />
        </div>
        <div className={CELL}>
          <GlassRadioHorizontal />
        </div>
        <div className={CELL}>
          <GlassRadioSizesColors />
        </div>
      </div>
    </div>
  )
}
