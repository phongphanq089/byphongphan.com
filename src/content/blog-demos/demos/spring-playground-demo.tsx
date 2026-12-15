import { motion } from "motion/react"
import { useState } from "react"

export function SpringPlaygroundDemo() {
  const [stiffness, setStiffness] = useState(320)
  const [damping, setDamping] = useState(24)
  const [active, setActive] = useState(false)

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex h-24 items-center justify-center rounded-lg border border-border/60 bg-muted/20 px-4">
        <motion.button
          type="button"
          onClick={() => setActive((v) => !v)}
          animate={{ x: active ? 72 : -72, rotate: active ? 12 : 0 }}
          transition={{ type: "spring", stiffness, damping }}
          className="rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground shadow-sm"
        >
          Click to bounce
        </motion.button>
      </div>

      <div className="grid grid-cols-2 gap-3 text-[11px]">
        <label className="flex flex-col gap-1 text-muted-foreground">
          <span className="flex justify-between">
            <span>Stiffness</span>
            <span className="font-mono text-foreground">{stiffness}</span>
          </span>
          <input
            type="range"
            min={80}
            max={600}
            step={10}
            value={stiffness}
            onChange={(e) => setStiffness(Number(e.target.value))}
            className="accent-primary"
          />
        </label>

        <label className="flex flex-col gap-1 text-muted-foreground">
          <span className="flex justify-between">
            <span>Damping</span>
            <span className="font-mono text-foreground">{damping}</span>
          </span>
          <input
            type="range"
            min={6}
            max={50}
            step={1}
            value={damping}
            onChange={(e) => setDamping(Number(e.target.value))}
            className="accent-primary"
          />
        </label>
      </div>
    </div>
  )
}
