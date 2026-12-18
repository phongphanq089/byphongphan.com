import { Loader2, RotateCcw, Save } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { Button } from "@/shared/ui/core/button"

export interface AdminUnsavedBarProps {
  visible: boolean
  isSaving?: boolean
  label?: string
  saveLabel?: string
  discardLabel?: string
  onDiscard: () => void
  onSave: () => void
}

export function AdminUnsavedBar({
  visible,
  isSaving = false,
  label = "You have unsaved changes",
  saveLabel = "Save changes",
  discardLabel = "Discard",
  onDiscard,
  onSave,
}: AdminUnsavedBarProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="region"
          aria-label="Unsaved changes actions"
          initial={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.2,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="sticky bottom-4 z-30 mx-auto mt-2 w-full max-w-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/90 px-4 py-2.5 shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <span className="size-2 shrink-0 rounded-full bg-amber-500" />
              <span className="text-xs font-medium text-foreground">
                {label}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 text-xs"
                disabled={isSaving}
                onClick={onDiscard}
              >
                <RotateCcw className="size-3.5" />
                <span>{discardLabel}</span>
              </Button>

              <Button
                type="button"
                size="sm"
                className="h-8 gap-1.5 text-xs"
                disabled={isSaving}
                onClick={onSave}
              >
                {isSaving ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Save className="size-3.5" />
                )}
                <span>{isSaving ? "Saving..." : saveLabel}</span>
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
