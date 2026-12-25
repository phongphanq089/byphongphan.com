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
  type GlassComboboxOpening,
} from "@/registry/animated/glass-combobox"

const FRAMEWORKS = [
  { value: "tanstack-start", label: "TanStack Start" },
  { value: "react", label: "React 19" },
  { value: "base-ui", label: "Base UI" },
  { value: "tailwind", label: "Tailwind CSS" },
  { value: "motion", label: "Motion" },
]

const OPENINGS: { opening: GlassComboboxOpening; label: string }[] = [
  { opening: "stretch", label: "Stretch (Spring Neck)" },
  { opening: "morph", label: "Morph (Control to Surface)" },
  { opening: "grow", label: "Grow (Anchor Expansion)" },
]

export function GlassComboboxDemo() {
  return (
    <div className="flex w-full max-w-3xl flex-col items-center justify-center gap-8 p-6">
      <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3">
        {OPENINGS.map(({ opening, label }) => (
          <div key={opening} className="flex flex-col gap-2">
            <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
              {label}
            </span>
            <GlassCombobox items={FRAMEWORKS} opening={opening}>
              <GlassComboboxInput
                placeholder="Search framework..."
                showClear
                startAddon={<SearchIcon />}
              />
              <GlassComboboxContent>
                <GlassComboboxEmpty>No framework found.</GlassComboboxEmpty>
                <GlassComboboxList>
                  {(item: (typeof FRAMEWORKS)[number], index: number) => (
                    <GlassComboboxItem
                      key={item.value}
                      value={item}
                      index={index}
                    >
                      {item.label}
                    </GlassComboboxItem>
                  )}
                </GlassComboboxList>
              </GlassComboboxContent>
            </GlassCombobox>
          </div>
        ))}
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
          opening="stretch"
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
