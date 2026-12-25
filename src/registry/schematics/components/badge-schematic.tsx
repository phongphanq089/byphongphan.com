export function BadgeSchematic() {
  return (
    <div className="flex w-full max-w-[220px] flex-wrap items-center justify-center gap-2 select-none">
      <span className="inline-flex h-5 items-center rounded-sm bg-foreground px-2 text-[10px] font-medium text-background">
        Default
      </span>
      <span className="inline-flex h-5 items-center rounded-sm bg-muted px-2 text-[10px] font-medium text-foreground">
        Secondary
      </span>
      <span className="inline-flex h-5 items-center rounded-sm border border-border px-2 text-[10px] font-medium text-muted-foreground">
        Outline
      </span>
      <span className="inline-flex h-5 items-center gap-1.5 rounded-sm border border-border bg-card px-2 text-[10px] font-medium text-foreground">
        <span className="size-1.5 rounded-full bg-foreground" />
        Active
      </span>
    </div>
  )
}

export default BadgeSchematic
