import { SearchIcon } from "lucide-react"

import {
  GlassCombobox,
  GlassComboboxContent,
  GlassComboboxEmpty,
  GlassComboboxInput,
  GlassComboboxItem,
  GlassComboboxList,
} from "@/registry/animated/glass-combobox"

const FRAMEWORKS = [
  { value: "tanstack-start", label: "TanStack Start" },
  { value: "react", label: "React 19" },
  { value: "base-ui", label: "Base UI" },
  { value: "tailwind", label: "Tailwind CSS" },
  { value: "motion", label: "Motion" },
]

export function GlassComboboxDemo() {
  return (
    <div className="flex min-h-[340px] w-full items-center justify-center p-6">
      <div className="w-72">
        <GlassCombobox items={FRAMEWORKS} opening="stretch">
          <GlassComboboxInput
            placeholder="Search framework..."
            showClear
            startAddon={<SearchIcon />}
          />
          <GlassComboboxContent>
            <GlassComboboxEmpty>No framework found.</GlassComboboxEmpty>
            <GlassComboboxList>
              {(item: (typeof FRAMEWORKS)[number], index: number) => (
                <GlassComboboxItem key={item.value} value={item} index={index}>
                  {item.label}
                </GlassComboboxItem>
              )}
            </GlassComboboxList>
          </GlassComboboxContent>
        </GlassCombobox>
      </div>
    </div>
  )
}
