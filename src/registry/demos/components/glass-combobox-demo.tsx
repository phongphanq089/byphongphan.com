import { SearchIcon } from "lucide-react"

import {
  GlassCombobox,
  GlassComboboxChip,
  GlassComboboxChips,
  GlassComboboxChipsInput,
  GlassComboboxContent,
  GlassComboboxEmpty,
  GlassComboboxInput,
  GlassComboboxItem,
  GlassComboboxList,
  GlassComboboxValue,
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
    <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-8 p-6">
      {/* Single Select */}
      <div className="flex w-full max-w-md flex-col gap-2">
        <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Single Select
        </span>
        <GlassCombobox items={FRAMEWORKS}>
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

      {/* Multiple Chips */}
      <div className="flex w-full max-w-md flex-col gap-2 border-t border-border/60 pt-6">
        <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Multiple Chips
        </span>
        <GlassCombobox
          defaultValue={[FRAMEWORKS[0], FRAMEWORKS[2]]}
          items={FRAMEWORKS}
          multiple
        >
          <GlassComboboxChips startAddon={<SearchIcon />}>
            <GlassComboboxValue>
              {(value: (typeof FRAMEWORKS)[number][]) => (
                <>
                  {value.map((item) => (
                    <GlassComboboxChip key={item.value}>
                      {item.label}
                    </GlassComboboxChip>
                  ))}
                  <GlassComboboxChipsInput placeholder="Add stack..." />
                </>
              )}
            </GlassComboboxValue>
          </GlassComboboxChips>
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
