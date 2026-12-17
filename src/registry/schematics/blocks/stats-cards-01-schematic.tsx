import { Layers } from "lucide-react"

export function StatsCards01Schematic() {
  return (
    <div className="flex flex-col items-center gap-2">
      {/* Top Header Badge */}
      <div className="flex items-center gap-2 font-mono text-[8px] text-muted-foreground">
        <Layers className="size-3 text-[#FF4400]" />
        <span>STACKED STATS • MARKETING 01</span>
      </div>

      {/* Miniature Overlapping Cards Mockup */}
      <div className="relative flex h-30 w-52 items-center justify-center overflow-hidden rounded-md border border-border/75 bg-card/90 p-2 shadow-xs">
        <div className="flex items-center justify-center">
          {/* Card 1: Revenue ($100k) */}
          <div className="relative z-10 flex h-18 w-11 -rotate-4 flex-col justify-between rounded-[6px] border border-border/75 bg-background p-1 shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-6">
            <div className="h-1.5 w-6 rounded-xs bg-[#FF4400]" />
            <div className="flex flex-col gap-0.5">
              <div className="h-0.5 w-7 rounded-xs bg-[#FF4400]/80" />
              <div className="h-px w-full bg-[#FF4400]/30" />
              <div className="h-0.5 w-5 rounded-xs bg-[#FF4400]/50" />
            </div>
          </div>

          {/* Card 2: Image 1 */}
          <div className="relative z-20 -ml-3 flex h-18 w-11 rotate-2 flex-col justify-start overflow-hidden rounded-[6px] border border-border/70 bg-muted p-1 shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-0">
            <div className="h-1.5 w-5 rounded-full bg-background/90 shadow-2xs" />
          </div>

          {/* Card 3: Orange Impressions (37M+) */}
          <div className="relative z-30 -ml-3 flex h-18 w-11 rotate-6 flex-col justify-between rounded-[6px] bg-[#FF4400] p-1 shadow-md transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-4">
            <div className="h-1.5 w-6 rounded-xs bg-[#ffffff]" />
            <div className="flex flex-col gap-0.5">
              <div className="h-0.5 w-7 rounded-xs bg-[#ffffff]/90" />
              <div className="h-px w-full bg-[#ffffff]/40" />
              <div className="h-0.5 w-5 rounded-xs bg-[#ffffff]/60" />
            </div>
          </div>

          {/* Card 4: Image 2 */}
          <div className="relative z-40 -ml-3 flex h-18 w-11 -rotate-3 flex-col justify-end overflow-hidden rounded-[6px] border border-border/70 bg-muted/80 p-1 shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-1">
            <div className="h-1.5 w-5 self-end rounded-full bg-background/90 shadow-2xs" />
          </div>
        </div>
      </div>
    </div>
  )
}
