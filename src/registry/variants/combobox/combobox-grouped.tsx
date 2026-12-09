import * as React from "react"

import {
  Combobox,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxSeparator,
} from "@/registry/ui/combobox"
import { Field, FieldLabel } from "@/registry/ui/field"

interface Option {
  label: string
  value: string
}

interface OptionGroup {
  value: string
  items: Option[]
}

const GROUPS: OptionGroup[] = [
  {
    value: "Frontend",
    items: [
      { label: "React 19", value: "react" },
      { label: "TanStack Router", value: "tanstack-router" },
      { label: "Tailwind CSS", value: "tailwind" },
    ],
  },
  {
    value: "Backend & Data",
    items: [
      { label: "Node.js", value: "nodejs" },
      { label: "PostgreSQL", value: "postgres" },
      { label: "Drizzle ORM", value: "drizzle" },
    ],
  },
  {
    value: "Deployment",
    items: [
      { label: "Netlify Edge", value: "netlify" },
      { label: "Cloudflare Workers", value: "cloudflare" },
    ],
  },
]

export function ComboboxGrouped() {
  return (
    <Field className="w-xs">
      <FieldLabel htmlFor="combobox-grouped">Technology</FieldLabel>
      <Combobox items={GROUPS}>
        <ComboboxInput
          id="combobox-grouped"
          placeholder="Search stack..."
          showClear
        />
        <ComboboxPopup>
          <ComboboxEmpty>No results found.</ComboboxEmpty>
          <ComboboxList>
            {(group: OptionGroup, index: number) => (
              <React.Fragment key={group.value}>
                {index > 0 ? <ComboboxSeparator /> : null}
                <ComboboxGroup items={group.items}>
                  <ComboboxGroupLabel>{group.value}</ComboboxGroupLabel>
                  <ComboboxCollection>
                    {(item: Option) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxCollection>
                </ComboboxGroup>
              </React.Fragment>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
    </Field>
  )
}

export default ComboboxGrouped
