import * as React from "react"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxValue,
} from "@/registry/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/registry/ui/field"

interface TagItem {
  label: string
  value: string
}

const TAGS: TagItem[] = [
  { label: "TypeScript", value: "typescript" },
  { label: "React", value: "react" },
  { label: "Tailwind CSS", value: "tailwind" },
  { label: "Base UI", value: "base-ui" },
  { label: "TanStack", value: "tanstack" },
  { label: "Node.js", value: "nodejs" },
]

export function ComboboxMultiple() {
  const [selected, setSelected] = React.useState<TagItem[]>([TAGS[0], TAGS[1]])

  return (
    <Field className="w-sm">
      <FieldLabel htmlFor="combobox-chips">Tech Stack</FieldLabel>
      <Combobox
        multiple
        items={TAGS}
        value={selected}
        onValueChange={setSelected}
      >
        <ComboboxChips>
          <ComboboxValue>
            {(items: TagItem[]) => (
              <>
                {items.map((item) => (
                  <ComboboxChip key={item.value} aria-label={item.label}>
                    {item.label}
                  </ComboboxChip>
                ))}
                <ComboboxChipsInput
                  id="combobox-chips"
                  placeholder={items.length === 0 ? "Add tags..." : ""}
                />
              </>
            )}
          </ComboboxValue>
        </ComboboxChips>
        <ComboboxPopup>
          <ComboboxEmpty>No matching tags.</ComboboxEmpty>
          <ComboboxList>
            {(item: TagItem) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
      <FieldDescription>
        Select multiple tags or press Backspace to remove the last chip.
      </FieldDescription>
    </Field>
  )
}

export default ComboboxMultiple
