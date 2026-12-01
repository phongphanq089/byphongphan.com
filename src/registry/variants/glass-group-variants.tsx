import { BoldIcon, ItalicIcon, UnderlineIcon } from "lucide-react"

import type { ComponentVariant } from "@/features/component-ui/types"
import { GlassGroupDemo } from "@/registry/demos/components/glass-group-demo"
import {
  GlassGroup,
  GlassGroupItem,
  GlassGroupSeparator,
  GlassGroupText,
} from "@/registry/animated/glass-group"

export function GlassGroupToolbar() {
  return <GlassGroupDemo />
}

export function GlassGroupClear() {
  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-6">
      <GlassGroup material="clear" size="lg">
        <GlassGroupText>Format</GlassGroupText>
        <GlassGroupSeparator />
        <GlassGroupItem aria-label="Bold">
          <BoldIcon />
        </GlassGroupItem>
        <GlassGroupItem aria-label="Italic">
          <ItalicIcon />
        </GlassGroupItem>
        <GlassGroupItem aria-label="Underline">
          <UnderlineIcon />
        </GlassGroupItem>
      </GlassGroup>
    </div>
  )
}

export function GlassGroupVertical() {
  return (
    <div className="flex min-h-[260px] w-full items-center justify-center p-6">
      <GlassGroup orientation="vertical" material="clear">
        <GlassGroupItem>Archive</GlassGroupItem>
        <GlassGroupSeparator />
        <GlassGroupItem>Snooze</GlassGroupItem>
        <GlassGroupSeparator />
        <GlassGroupItem className="text-red-500">Delete</GlassGroupItem>
      </GlassGroup>
    </div>
  )
}

export const GLASS_GROUP_VARIANTS: ComponentVariant[] = [
  {
    id: "glass-group-toolbar",
    title: "Nested Action Toolbar",
    description:
      "Mixed clear and tinted glass clusters with an attached GlassDropdownMenu trigger.",
    component: GlassGroupToolbar,
  },
  {
    id: "glass-group-clear",
    title: "Clear Glass + Text",
    description:
      "Refracting clear glass bar with GlassGroupText label and icon actions.",
    component: GlassGroupClear,
  },
  {
    id: "glass-group-vertical",
    title: "Vertical Stack",
    description:
      "Stacked glass group with concentric corner radii and horizontal separators.",
    component: GlassGroupVertical,
  },
]
