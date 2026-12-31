export function MobileMockupSchematic() {
  return (
    <div className="flex h-28 w-full max-w-[200px] items-center justify-center select-none">
      <div className="flex h-[98px] w-[50px] flex-col overflow-hidden rounded-[12px] border-[3px] border-foreground bg-background p-1 shadow-md">
        {/* Dynamic Island */}
        <div className="mx-auto mt-0.5 mb-2 h-1.5 w-5 rounded-full bg-foreground" />
        {/* Screen */}
        <div className="flex flex-1 flex-col gap-1.5 px-1">
          <div className="h-2 w-6 rounded-xs bg-foreground/80" />
          <div className="h-1.5 w-full rounded-xs bg-muted" />
          <div className="mt-auto mb-1 flex flex-col gap-1">
            <div className="h-4 rounded-xs border border-border bg-card" />
            <div className="h-4 rounded-xs border border-border bg-card" />
          </div>
        </div>
        {/* Home indicator */}
        <div className="mx-auto mt-1 h-0.5 w-4 rounded-full bg-foreground/30" />
      </div>
    </div>
  )
}

export default MobileMockupSchematic
