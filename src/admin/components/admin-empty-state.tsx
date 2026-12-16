import { Database, Eye, Inbox, Sparkles } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "@/shared/lib/utils"
import {
  UnboxingBucket,
  type UnboxingChipItem,
} from "@/shared/ui/system/unboxing-bucket"

const ADMIN_EMPTY_CHIPS: UnboxingChipItem[] = [
  {
    id: "empty-inbox",
    title: "Nothing Here Yet",
    description: "Ready for your first record",
    icon: Inbox,
  },
  {
    id: "empty-setup",
    title: "Quick Initialization",
    description: "Start with defaults or from scratch",
    icon: Sparkles,
  },
  {
    id: "empty-db",
    title: "Neon PostgreSQL",
    description: "Synced directly to your database",
    icon: Database,
  },
  {
    id: "empty-preview",
    title: "Live Preview",
    description: "Review changes in real time",
    icon: Eye,
  },
]

export interface AdminEmptyStateProps {
  icon?: ReactNode
  title: string
  description: string
  actions?: ReactNode
  chips?: UnboxingChipItem[]
  showIllustration?: boolean
  fullHeight?: boolean
  className?: string
}

function splitTwoToneTitle(title: string): {
  primary: string
  muted: string | null
} {
  const words = title.trim().split(/\s+/)
  if (words.length <= 2) {
    return { primary: title, muted: null }
  }
  const splitIndex = words.length <= 4 ? 1 : Math.ceil(words.length / 2)
  return {
    primary: words.slice(0, splitIndex).join(" "),
    muted: words.slice(splitIndex).join(" "),
  }
}

export function AdminEmptyState({
  title,
  description,
  actions,
  chips = ADMIN_EMPTY_CHIPS,
  showIllustration = true,
  fullHeight = true,
  className,
}: AdminEmptyStateProps) {
  const { primary, muted } = splitTwoToneTitle(title)

  return (
    <div
      className={cn(
        "relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border/80 bg-muted/10 px-6 py-12 text-center",
        fullHeight && "min-h-[calc(100svh-15rem)]",
        className
      )}
    >
      {showIllustration && (
        <div className="mb-4 w-full max-w-[300px] sm:max-w-[340px]">
          <UnboxingBucket chips={chips} />
        </div>
      )}

      <h3 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        <span>{primary}</span>
        {muted && (
          <>
            {" "}
            <span className="text-muted-foreground/60">{muted}</span>
          </>
        )}
      </h3>

      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      {actions && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {actions}
        </div>
      )}
    </div>
  )
}
