import { Boxes } from "lucide-react"

export function NotFound02Schematic() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-2 font-mono text-[8px] text-muted-foreground">
        <Boxes className="size-3 text-foreground/70" />
        <span>2D GRAVITY • PHYSICS 404</span>
      </div>
      <div className="relative h-30 w-50 overflow-hidden rounded-md border border-border/75 bg-card/90">
        <div className="absolute inset-x-0 top-1.5 flex flex-col items-center gap-0.5">
          <div className="h-1 w-7 rounded-full bg-foreground/40" />
          <div className="flex gap-1">
            <div className="h-1 w-3 rounded-full border border-border/70 bg-muted/40" />
            <div className="h-1 w-2.5 rounded-full border border-border/70 bg-muted/40" />
          </div>
        </div>
        <div className="absolute bottom-[18px] left-1.5 size-4 rounded-[2px] border border-border/70 bg-foreground/15 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:-rotate-3" />
        <div className="absolute bottom-0.5 left-1.5 size-4 rounded-[2px] border border-border/75 bg-foreground/25" />
        <div className="absolute bottom-[12px] left-[25px] h-4 w-3.5 rounded-[2px] border border-border/70 bg-foreground/20 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-3" />
        <div className="absolute bottom-0.5 left-[24px] h-2.5 w-4 rounded-[2px] border border-border/60 bg-foreground/10" />
        <div className="absolute bottom-0.5 left-[42px] size-5 rounded-[2px] border border-border bg-foreground/30 transition-transform duration-300 group-hover:-translate-y-0.5" />
        <div className="absolute bottom-0.5 left-[64px] h-5 w-3.5 rounded-[2px] border border-border/70 bg-foreground/20" />
        <div className="absolute bottom-0.5 left-[80px] size-3.5 rounded-[2px] border border-border/60 bg-foreground/15" />
        <div className="absolute right-2.5 bottom-1 h-6 w-4.5 -rotate-[18deg] rounded-[2px] border border-border bg-foreground/25 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:-rotate-12" />
      </div>
    </div>
  )
}
