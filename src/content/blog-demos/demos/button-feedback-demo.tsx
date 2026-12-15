import { Check, Loader2 } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"

export function BadButtonFeedbackDemo() {
  const [clicks, setClicks] = useState(0)
  const [saved, setSaved] = useState(false)

  const handleClick = () => {
    setClicks((c) => c + 1)
    setTimeout(() => {
      setSaved(true)
    }, 900)
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={handleClick}
        className="rounded-md bg-zinc-800 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-700"
      >
        {saved ? "Saved!" : "Save changes"}
      </button>
      <p className="text-[11px] text-muted-foreground">
        Requests fired:{" "}
        <span className="font-mono text-rose-500">{clicks}</span>
      </p>
    </div>
  )
}

export function GoodButtonFeedbackDemo() {
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle")
  const [clicks, setClicks] = useState(0)

  const handleClick = () => {
    if (status !== "idle") return
    setClicks((c) => c + 1)
    setStatus("loading")
    setTimeout(() => {
      setStatus("done")
      setTimeout(() => setStatus("idle"), 1400)
    }, 900)
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <motion.button
        type="button"
        disabled={status !== "idle"}
        whileTap={status === "idle" ? { scale: 0.97 } : undefined}
        onClick={handleClick}
        className="inline-flex h-8 min-w-[128px] items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-xs font-medium text-primary-foreground shadow-xs transition-opacity disabled:cursor-not-allowed disabled:opacity-80"
      >
        <AnimatePresence mode="wait" initial={false}>
          {status === "loading" ? (
            <motion.span
              key="loading"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="inline-flex items-center gap-1.5"
            >
              <Loader2 className="size-3.5 animate-spin" />
              <span>Saving...</span>
            </motion.span>
          ) : status === "done" ? (
            <motion.span
              key="done"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              className="inline-flex items-center gap-1.5"
            >
              <Check className="size-3.5" />
              <span>Saved</span>
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
            >
              Save changes
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      <p className="text-[11px] text-muted-foreground">
        Requests fired:{" "}
        <span className="font-mono text-emerald-500">{clicks}</span>
      </p>
    </div>
  )
}
