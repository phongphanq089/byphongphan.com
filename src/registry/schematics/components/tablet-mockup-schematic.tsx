export function TabletMockupSchematic() {
  return (
    <div className="flex h-28 w-full max-w-[200px] items-center justify-center select-none">
      <div className="relative flex h-[96px] w-[70px] flex-col overflow-hidden rounded-lg border-[3px] border-foreground/75 bg-card p-1.5 shadow-sm">
        {/* Front camera dot */}
        <div className="mx-auto mb-1.5 size-1 rounded-full bg-muted-foreground/50" />
        {/* Screen */}
        <div className="flex flex-1 flex-col gap-1.5 rounded-sm bg-muted/40 p-1.5">
          <div className="h-2 w-8 rounded-xs bg-foreground/75" />
          <div className="h-1.5 w-full rounded-xs bg-muted" />
          <div className="mt-auto grid grid-cols-2 gap-1">
            <div className="h-6 rounded-xs border border-border bg-background/80" />
            <div className="h-6 rounded-xs border border-border bg-background/80" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default TabletMockupSchematic
