import type { ComponentVariant } from "@/features/component-ui/types"
import { ComboboxDemo } from "@/registry/demos/components/combobox-demo"

import ComboboxGrouped from "./combobox/combobox-grouped"
import ComboboxIcons from "./combobox/combobox-icons"
import ComboboxInputInsidePopup from "./combobox/combobox-input-inside-popup"
import ComboboxMobileDrawer from "./combobox/combobox-mobile-drawer"
import ComboboxMultiple from "./combobox/combobox-multiple"
import ComboboxSelectButton from "./combobox/combobox-select-button"
import ComboboxSizes from "./combobox/combobox-sizes"

export const COMBOBOX_VARIANTS: ComponentVariant[] = [
  {
    id: "combobox-demo",
    title: "Basic Combobox",
    description:
      "Searchable autocomplete input with clear button and empty state.",
    component: ComboboxDemo,
  },
  {
    id: "combobox-multiple",
    title: "Multiple Chips",
    description:
      "Multi-select combobox rendering removable chips inside the input container.",
    component: ComboboxMultiple,
  },
  {
    id: "combobox-grouped",
    title: "Grouped Options",
    description:
      "Categorized option groups with section labels and separators.",
    component: ComboboxGrouped,
  },
  {
    id: "combobox-icons",
    title: "With Icons & Addon",
    description:
      "Leading search addon paired with icon-prefixed command items.",
    component: ComboboxIcons,
  },
  {
    id: "combobox-input-inside-popup",
    title: "With Input Inside Popup",
    description:
      "Trigger button opening a popup with an embedded search input above the list.",
    component: ComboboxInputInsidePopup,
  },
  {
    id: "combobox-select-button",
    title: "With Select-like Button",
    description:
      "Uses SelectButton as a render prop on ComboboxTrigger to match a Select trigger.",
    component: ComboboxSelectButton,
  },
  {
    id: "combobox-mobile-drawer",
    title: "Responsive Mobile Drawer",
    description:
      "Uses mobileDrawer prop to automatically switch to a bottom Drawer on mobile viewports.",
    component: ComboboxMobileDrawer,
  },
  {
    id: "combobox-sizes",
    title: "Sizes (sm, default, lg)",
    description:
      "Calibrated sm, default, and lg input heights with clear trigger.",
    component: ComboboxSizes,
  },
]

export {
  ComboboxDemo,
  ComboboxGrouped,
  ComboboxIcons,
  ComboboxInputInsidePopup,
  ComboboxMobileDrawer,
  ComboboxMultiple,
  ComboboxSelectButton,
  ComboboxSizes,
}
