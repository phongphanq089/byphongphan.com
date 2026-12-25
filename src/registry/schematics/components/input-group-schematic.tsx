export function InputGroupSchematic() {
  return (
    <div className="flex w-full max-w-[220px] items-center select-none">
      <div className="flex h-8 w-full items-center overflow-hidden rounded-md border border-border bg-background">
        <span className="flex h-full items-center border-r border-border bg-muted/60 px-2 font-mono text-[10px] text-muted-foreground">
          https://
        </span>
        <span className="flex-1 truncate px-2 text-xs text-foreground">
          byphongphan
        </span>
        <span className="flex h-full items-center border-l border-border bg-muted/60 px-2 font-mono text-[10px] text-muted-foreground">
          .com
        </span>
      </div>
    </div>
  )
}

export default InputGroupSchematic
