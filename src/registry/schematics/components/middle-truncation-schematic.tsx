export function MiddleTruncationSchematic() {
  return (
    <div className="flex w-full max-w-[215px] flex-col items-center gap-1.5 select-none">
      <div className="flex w-full items-center justify-center rounded-md border border-border bg-card px-3 py-2 font-mono text-[11px] text-foreground">
        <span>src/registry/</span>
        <span className="mx-0.5 rounded-xs bg-muted px-1 text-muted-foreground">
          …
        </span>
        <span>button.tsx</span>
      </div>
      <span className="font-mono text-[9.5px] text-muted-foreground">
        Preserves start &amp; extension
      </span>
    </div>
  )
}

export default MiddleTruncationSchematic
