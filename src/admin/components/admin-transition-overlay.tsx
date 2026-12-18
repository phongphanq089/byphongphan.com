import { Loader2 } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

export interface AdminTransitionOverlayProps {
  open: boolean
  title?: string
  description?: string
}

export function AdminTransitionOverlay({
  open,
  title = "Redirecting...",
  description = "Please wait a moment.",
}: AdminTransitionOverlayProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.2,
            ease: "easeOut",
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 p-6 text-center"
        >
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0.96 }
            }
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col items-center"
          >
            <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-background/60 shadow-sm">
              <Loader2 className="size-5 animate-spin text-foreground" />
            </div>
            <p className="text-sm font-medium tracking-tight text-foreground">
              {title}
            </p>
            <p className="mt-1.5 text-xs text-foreground/55">{description}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
