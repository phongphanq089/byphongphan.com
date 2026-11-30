import { SearchIcon } from "lucide-react"

import type { ComponentVariant } from "@/features/component-ui/types"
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

function GlassComboboxSinglePreset({
  opening,
}: {
  opening: GlassComboboxOpening
}) {
  return (
    <div className="flex min-h-[340px] w-full items-center justify-center p-6">
      <div className="w-72">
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

export function GlassComboboxStretch() {
  return <GlassComboboxSinglePreset opening="stretch" />
}

export function GlassComboboxMorph() {
  return <GlassComboboxSinglePreset opening="morph" />
}

export function GlassComboboxGrow() {
  return <GlassComboboxSinglePreset opening="grow" />
}

export function GlassComboboxMultiple() {
  return (
    <div className="flex min-h-[340px] w-full items-center justify-center p-6">
      <div className="w-full max-w-sm">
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

export const GLASS_COMBOBOX_VARIANTS: ComponentVariant[] = [
  {
    id: "glass-combobox-stretch",
    title: "Stretch (Spring Neck)",
    description:
      "The filtered list swells out of the search pill on a stretching liquid-glass neck.",
    component: GlassComboboxStretch,
  },
  {
    id: "glass-combobox-morph",
    title: "Morph (Control to Surface)",
    description:
      "The combobox input morphs seamlessly into the liquid-glass results surface.",
    component: GlassComboboxMorph,
  },
  {
    id: "glass-combobox-grow",
    title: "Grow (Anchor Expansion)",
    description:
      "The anchor glass expands smoothly into the combobox list and retracts along the same path.",
    component: GlassComboboxGrow,
  },
  {
    id: "glass-combobox-multiple",
    title: "Multiple (Chips)",
    description:
      "Multi-select combobox with liquid-glass chip container and inline filtering.",
    component: GlassComboboxMultiple,
  },
]
