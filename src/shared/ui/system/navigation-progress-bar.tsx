import { useRouterState } from "@tanstack/react-router"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

/**
 * Global top navigation progress bar driven by TanStack Router's loading state.
 */
export function NavigationProgressBar() {
  const isLoading = useRouterState({ select: (s) => s.isLoading })
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    if (!isLoading) return null
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2.5px] bg-linear-to-r from-[#7C3AED] via-[#DB2777] to-[#EA580C] dark:from-[#A97CF8] dark:via-[#F38CB8] dark:to-[#FDCC92]"
      />
    )
  }

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="global-nav-progress"
          aria-hidden="true"
          initial={{ scaleX: 0.06, opacity: 1 }}
          animate={{
            scaleX: 0.86,
            opacity: 1,
            transition: {
              scaleX: { duration: 3.5, ease: [0.12, 0.88, 0.28, 1] },
              opacity: { duration: 0.12 },
            },
          }}
          exit={{
            scaleX: 1,
            opacity: 0,
            transition: {
              scaleX: { duration: 0.16, ease: "easeOut" },
              opacity: { duration: 0.2, delay: 0.12 },
            },
          }}
          className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2.5px] origin-left bg-linear-to-r from-[#7C3AED] via-[#DB2777] to-[#EA580C] dark:from-[#A97CF8] dark:via-[#F38CB8] dark:to-[#FDCC92]"
        />
      )}
    </AnimatePresence>
  )
}
