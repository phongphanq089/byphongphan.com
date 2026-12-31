import type { ComponentVariant } from "@/features/component-ui/types"
import { OverflowRailDemo } from "@/registry/demos/components/overflow-rail-demo"

import OverflowRailCalendarStrip from "./overflow-rail/overflow-rail-calendar-strip"

export const OVERFLOW_RAIL_VARIANTS: ComponentVariant[] = [
  {
    id: "overflow-rail-demo",
    title: "Studio Shelf & Navigation (Default)",
    description:
      "Choreographed filter chips, wireframe registry shelf with header counter/controls, spring progress bar, and underline workspace tabs.",
    component: OverflowRailDemo,
  },
  {
    id: "overflow-rail-calendar-strip",
    title: "Date & Time Slot Strip",
    description:
      "21-day booking picker with start-aligned snap detents, week hairline dividers, and dynamic time slot selection.",
    component: OverflowRailCalendarStrip,
  },
]

export { OverflowRailCalendarStrip }
