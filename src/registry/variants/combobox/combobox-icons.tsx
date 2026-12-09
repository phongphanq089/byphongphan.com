import { Code2, Globe, Search, Settings, Shield, Sparkles } from "lucide-react"
import type * as React from "react"

import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/registry/ui/combobox"
import { Field, FieldLabel } from "@/registry/ui/field"

interface CommandItem {
  label: string
  value: string
  icon: React.ReactNode
}

const COMMANDS: CommandItem[] = [
  {
    label: "Edge Network",
    value: "edge",
    icon: <Globe className="size-4 text-muted-foreground" />,
  },
  {
    label: "Components API",
    value: "api",
    icon: <Code2 className="size-4 text-muted-foreground" />,
  },
  {
    label: "AI Assistant",
    value: "ai",
    icon: <Sparkles className="size-4 text-muted-foreground" />,
  },
  {
    label: "Access Control",
    value: "security",
    icon: <Shield className="size-4 text-muted-foreground" />,
  },
  {
    label: "Workspace Settings",
    value: "settings",
    icon: <Settings className="size-4 text-muted-foreground" />,
  },
]

export function ComboboxIcons() {
  return (
    <Field className="w-xs">
      <FieldLabel htmlFor="combobox-icons">Quick Jump</FieldLabel>
      <Combobox items={COMMANDS}>
        <ComboboxInput
          id="combobox-icons"
          placeholder="Search destination..."
          startAddon={<Search />}
          showClear
        />
        <ComboboxPopup>
          <ComboboxEmpty>No matching destination.</ComboboxEmpty>
          <ComboboxList>
            {(item: CommandItem) => (
              <ComboboxItem key={item.value} value={item}>
                {item.icon}
                <span className="truncate">{item.label}</span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
    </Field>
  )
}

export default ComboboxIcons
