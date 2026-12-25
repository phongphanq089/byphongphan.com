export interface DefaultBlockSchematicProps {
  title?: string
}

export function DefaultBlockSchematic({ title }: DefaultBlockSchematicProps) {
  return (
    <div className="flex h-24 w-full max-w-[220px] items-center justify-center rounded-lg border border-dashed border-border/70 bg-muted/20 px-4 text-center select-none">
      <span className="truncate font-mono text-[10px] text-muted-foreground">
        {title || "Block Preview"}
      </span>
    </div>
  )
}
