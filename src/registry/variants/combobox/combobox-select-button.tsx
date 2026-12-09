import { Search } from "lucide-react"

import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxTrigger,
  ComboboxValue,
} from "@/registry/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/registry/ui/field"
import { SelectButton } from "@/registry/ui/select"

interface Framework {
  label: string
  value: string
}

const FRAMEWORKS: Framework[] = [
  { label: "React 19", value: "react" },
  { label: "TanStack Start", value: "tanstack" },
  { label: "Next.js 15", value: "nextjs" },
  { label: "Astro", value: "astro" },
  { label: "SvelteKit", value: "sveltekit" },
]

export function ComboboxSelectButton() {
  return (
    <Field className="w-xs">
      <FieldLabel>Framework</FieldLabel>
      <Combobox items={FRAMEWORKS}>
        <ComboboxTrigger
          render={
            <SelectButton className="w-full">
              <ComboboxValue>
                {(item: Framework | null) =>
                  item ? (
                    item.label
                  ) : (
                    <span className="text-muted-foreground/72">
                      Select a framework
                    </span>
                  )
                }
              </ComboboxValue>
            </SelectButton>
          }
        />
        <ComboboxPopup>
          <div className="border-b border-border/60 p-1.5">
            <ComboboxInput
              placeholder="Filter frameworks..."
              showTrigger={false}
              showClear
              startAddon={<Search />}
            />
          </div>
          <ComboboxEmpty>No framework found.</ComboboxEmpty>
          <ComboboxList>
            {(item: Framework) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
      <FieldDescription>
        Uses SelectButton as a render prop on ComboboxTrigger.
      </FieldDescription>
    </Field>
  )
}

export default ComboboxSelectButton
