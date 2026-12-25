export function ButtonSchematic() {
  return (
    <div className="flex w-full max-w-[220px] flex-wrap items-center justify-center gap-2 select-none">
      <span className="inline-flex h-8 items-center rounded-md bg-foreground px-3 text-xs font-medium text-background">
        Primary
      </span>
      <span className="inline-flex h-8 items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground">
        Outline
      </span>
      <span className="inline-flex h-8 items-center rounded-md px-2.5 text-xs font-medium text-muted-foreground">
        Ghost
      </span>
    </div>
  )
}

export default ButtonSchematic
