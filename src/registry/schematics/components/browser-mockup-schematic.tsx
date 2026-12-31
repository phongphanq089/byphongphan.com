export function BrowserMockupSchematic() {
  return (
    <div className="flex h-28 w-full max-w-[200px] items-center justify-center select-none">
      <div className="flex h-[90px] w-[156px] flex-col overflow-hidden rounded-md border border-border bg-card shadow-xs">
        {/* Safari-like toolbar */}
        <div className="flex h-4 items-center gap-1 border-b border-border bg-muted/50 px-2">
          <span className="size-1 rounded-full bg-muted-foreground/45" />
          <span className="size-1 rounded-full bg-muted-foreground/45" />
          <span className="size-1 rounded-full bg-muted-foreground/45" />
          <div className="mx-auto h-2 w-16 rounded-xs bg-muted-foreground/20" />
        </div>
        {/* Viewport content */}
        <div className="flex flex-1 flex-col gap-1.5 p-2.5">
          <div className="h-2 w-16 rounded-xs bg-foreground/80" />
          <div className="h-1.5 w-24 rounded-xs bg-muted" />
          <div className="mt-auto grid grid-cols-3 gap-1.5">
            <div className="h-7 rounded-xs border border-border bg-muted/40" />
            <div className="h-7 rounded-xs border border-border bg-muted/40" />
            <div className="h-7 rounded-xs border border-border bg-muted/40" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default BrowserMockupSchematic
