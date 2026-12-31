import { Film, Image as ImageIcon, Music } from "lucide-react"

import { Badge } from "@/shared/ui/core/badge"

import type { MediaKind } from "../types"

interface MediaKindBadgeProps {
  kind: MediaKind
  overlay?: boolean
}

const KIND_CONFIG: Record<
  MediaKind,
  {
    label: string
    className: string
    overlayIconClass: string
    Icon: typeof ImageIcon
  }
> = {
  image: {
    label: "Image",
    className: "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-400",
    overlayIconClass: "text-sky-400",
    Icon: ImageIcon,
  },
  video: {
    label: "Video",
    className:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    overlayIconClass: "text-amber-400",
    Icon: Film,
  },
  audio: {
    label: "Audio",
    className:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    overlayIconClass: "text-emerald-400",
    Icon: Music,
  },
}

export function MediaKindBadge({ kind, overlay = false }: MediaKindBadgeProps) {
  const { label, className, overlayIconClass, Icon } = KIND_CONFIG[kind]

  if (overlay) {
    return (
      <Badge
        variant="outline"
        className="gap-1 border-white/15 bg-zinc-950/75 px-2 py-0.5 text-[10px] font-medium text-white shadow-xs backdrop-blur-md"
      >
        <Icon className={`size-2.5 ${overlayIconClass}`} />
        <span>{label}</span>
      </Badge>
    )
  }

  return (
    <Badge
      variant="outline"
      className={`gap-1 px-1.5 py-0.5 text-[10px] font-medium ${className}`}
    >
      <Icon className="size-2.5" />
      <span>{label}</span>
    </Badge>
  )
}
