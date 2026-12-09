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
import { Field, FieldDescription, FieldLabel } from "@/registry/ui/field"

interface Region {
  label: string
  value: string
}

const REGIONS: Region[] = [
  { label: "Singapore (sin1)", value: "sin1" },
  { label: "Tokyo (hnd1)", value: "hnd1" },
  { label: "Frankfurt (fra1)", value: "fra1" },
  { label: "US East (iad1)", value: "iad1" },
  { label: "US West (sfo1)", value: "sfo1" },
  { label: "Sydney (syd1)", value: "syd1" },
]

export function ComboboxMobileDrawer() {
  return (
    <Field className="w-xs">
      <FieldLabel>Deployment Region</FieldLabel>
      <Combobox
        items={REGIONS}
        defaultValue={REGIONS[0]}
        mobileDrawer
        drawerTitle="Select Region"
      >
        <ComboboxTrigger
          render={
            <Button variant="outline" className="w-full justify-between">
              <ComboboxValue>
                {(item: Region | null) =>
                  item ? item.label : "Select a region"
                }
              </ComboboxValue>
              <ChevronsUpDown className="size-4 opacity-60" />
            </Button>
          }
        />
        <ComboboxPopup>
          <div className="border-b border-border/60 p-1.5">
            <ComboboxInput
              placeholder="Search regions..."
              showTrigger={false}
              showClear
              startAddon={<Search />}
            />
          </div>
          <ComboboxEmpty>No region found.</ComboboxEmpty>
          <ComboboxList>
            {(item: Region) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
      <FieldDescription>
        Renders as a popover on desktop and switches to a bottom Drawer below
        640px via useMediaQuery.
      </FieldDescription>
    </Field>
  )
}

export default ComboboxMobileDrawer
