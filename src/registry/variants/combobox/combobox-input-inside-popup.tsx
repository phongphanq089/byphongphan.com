import { ChevronsUpDown, Search } from "lucide-react"

import { Button } from "@/registry/ui/button"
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
import { Field, FieldLabel } from "@/registry/ui/field"

interface Country {
  label: string
  value: string
}

const COUNTRIES: Country[] = [
  { label: "Vietnam", value: "vn" },
  { label: "United States", value: "us" },
  { label: "Japan", value: "jp" },
  { label: "Singapore", value: "sg" },
  { label: "Germany", value: "de" },
  { label: "United Kingdom", value: "uk" },
]

export function ComboboxInputInsidePopup() {
  return (
    <Field className="w-xs">
      <FieldLabel>Country</FieldLabel>
      <Combobox items={COUNTRIES} defaultValue={COUNTRIES[0]}>
        <ComboboxTrigger
          render={
            <Button variant="outline" className="w-full justify-between">
              <ComboboxValue>
                {(item: Country | null) =>
                  item ? item.label : "Select a country"
                }
              </ComboboxValue>
              <ChevronsUpDown className="size-4 opacity-60" />
            </Button>
          }
        />
        <ComboboxPopup>
          <div className="border-b border-border/60 p-1.5">
            <ComboboxInput
              placeholder="Search countries..."
              showTrigger={false}
              showClear
              startAddon={<Search />}
            />
          </div>
          <ComboboxEmpty>No country found.</ComboboxEmpty>
          <ComboboxList>
            {(item: Country) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
    </Field>
  )
}

export default ComboboxInputInsidePopup
