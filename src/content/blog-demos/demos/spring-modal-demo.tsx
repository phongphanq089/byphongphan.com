import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"

export function BadModalAnimationDemo() {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative flex min-h-[148px] w-full flex-col items-center justify-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
      >
        {open ? "Close card" : "Open card"}
      </button>

      {open && (
        <div
          style={{
            animation: "bad-pop 550ms linear forwards",
          }}
          className="mt-3 w-48 rounded-lg border border-border bg-card p-3 text-left shadow-md"
        >
          <p className="text-xs font-semibold text-foreground">Linear scale</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Starts from 0, slow linear easing feels robotic.
          </p>
        </div>
      )}

      <style>{`
        @keyframes bad-pop {
          from { opacity: 0; transform: scale(0); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  )
}

export function GoodModalAnimationDemo() {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative flex min-h-[148px] w-full flex-col items-center justify-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
      >
        {open ? "Close card" : "Open card"}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 4 }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 30,
              mass: 0.8,
            }}
            className="mt-3 w-48 rounded-lg border border-border bg-card p-3 text-left shadow-md"
          >
            <p className="text-xs font-semibold text-foreground">Spring pop</p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Starts at 0.94 with crisp spring &amp; exit transition.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
