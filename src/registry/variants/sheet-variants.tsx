import type { ComponentVariant } from "@/features/component-ui/types"
import { SheetDemo } from "@/registry/demos/components/sheet-demo"

import SheetSides from "./sheet/sheet-sides"
import SheetWithInset from "./sheet/sheet-with-inset"

export const SHEET_VARIANTS: ComponentVariant[] = [
  {
    id: "sheet-demo",
    title: "Basic Sheet",
    description:
      "Right-side slide-over sheet with profile form and compact footer actions.",
    component: SheetDemo,
  },
  {
    id: "sheet-sides",
    title: "Sides (top, right, bottom, left)",
    description:
      "Supports all four screen edges with max-width constraints on top and bottom sheets.",
    component: SheetSides,
  },
  {
    id: "sheet-with-inset",
    title: "Sheet with Inset",
    description:
      "Floating rounded sheet inset from the viewport edges across all four sides.",
    component: SheetWithInset,
  },
]

export { SheetDemo, SheetSides, SheetWithInset }
