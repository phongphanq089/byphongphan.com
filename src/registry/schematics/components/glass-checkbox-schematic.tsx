import { Check } from "lucide-react"

export function GlassCheckboxSchematic() {
  return (
    <div className="relative flex h-34 w-54 flex-col justify-between overflow-hidden rounded-xl border border-foreground/15 bg-muted/60 p-2.5 select-none dark:bg-neutral-950/80">
      <div className="pointer-events-none absolute -top-4 -right-4 size-20 rounded-full bg-sky-400/25 blur-xl" />
      <div className="pointer-events-none absolute -bottom-4 -left-4 size-20 rounded-full bg-indigo-400/25 blur-xl" />

      <div className="relative z-10 flex flex-1 flex-col justify-center gap-2.5 px-2">
        <div className="flex items-center gap-2.5">
          <div className="flex size-5 items-center justify-center rounded-md border border-sky-500/40 bg-sky-500 shadow-xs">
            <Check className="size-3 text-white" strokeWidth={2.5} />
          </div>
          <div className="h-1.5 w-24 rounded-full bg-foreground/75" />
        </div>

        <div className="flex items-center gap-2.5">
          <div className="size-5 rounded-md border border-foreground/20 bg-background/80 backdrop-blur-md dark:border-white/25 dark:bg-white/10" />
          <div className="h-1.5 w-18 rounded-full bg-foreground/35" />
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-foreground/10 pt-1 font-mono text-[8px] text-muted-foreground">
        <span>Base UI Checkbox</span>
        <span className="font-medium text-primary">Liquid Glass</span>
      </div>
    </div>
  )
}
