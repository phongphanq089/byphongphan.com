import type { ComponentVariant } from "@/features/component-ui/types"
import { FieldDemo } from "@/registry/demos/components/field-demo"

import FieldLayoutsStates from "./field/field-layouts-states"
import FieldZodBasic from "./field/field-zod-basic"
import FieldZodCards from "./field/field-zod-cards"
import FieldZodConditional from "./field/field-zod-conditional"
import FieldZodInputGroup from "./field/field-zod-input-group"
import FieldZodPassword from "./field/field-zod-password"
import FieldZodSelect from "./field/field-zod-select"

export const FIELD_VARIANTS: ComponentVariant[] = [
  {
    id: "field-demo",
    title: "Basic Field",
    description:
      "Vertical and horizontal field layouts with labels, descriptions, errors, switch, and checkbox.",
    component: FieldDemo,
  },
  {
    id: "field-zod-basic",
    title: "Zod Schema Validation",
    description:
      "Form submission validated with Zod, displaying per-field errors and clearing state on edit.",
    component: FieldZodBasic,
  },
  {
    id: "field-zod-password",
    title: "Multi-Rule & Cross-Field Validation",
    description:
      "Password strength checks rendering deduplicated error lists alongside confirmation matching.",
    component: FieldZodPassword,
  },
  {
    id: "field-zod-conditional",
    title: "Conditional & Toggle Validation",
    description:
      "Dynamic Zod superRefine rules driven by Switch state paired with required Checkbox acknowledgement.",
    component: FieldZodConditional,
  },
  {
    id: "field-zod-cards",
    title: "Selectable Field Cards",
    description:
      "Card-style radio and checkbox fields validated with Zod enums and minimum array lengths.",
    component: FieldZodCards,
  },
  {
    id: "field-zod-select",
    title: "Select & Enum Validation",
    description:
      "Select controls validated against Zod enum schemas with inline error feedback.",
    component: FieldZodSelect,
  },
  {
    id: "field-zod-input-group",
    title: "Input Group & Character Counter",
    description:
      "Composes domain InputGroup addons and a live Textarea character budget with Zod constraints.",
    component: FieldZodInputGroup,
  },
  {
    id: "field-layouts-states",
    title: "Responsive Layouts & States",
    description:
      "Container-responsive orientation, solid disabled surfaces, inline invalid states, and separators.",
    component: FieldLayoutsStates,
  },
]

export {
  FieldLayoutsStates,
  FieldZodBasic,
  FieldZodCards,
  FieldZodConditional,
  FieldZodInputGroup,
  FieldZodPassword,
  FieldZodSelect,
}
