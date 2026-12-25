export function CornerButtonSchematic() {
  return (
    <div className="flex w-full max-w-[200px] items-center justify-center py-2 select-none">
      <div className="relative inline-flex h-9 items-center border border-border bg-background px-4 text-xs font-medium text-foreground">
        <span className="absolute -top-px -left-px size-2 border-t-2 border-l-2 border-foreground" />
        <span className="absolute -top-px -right-px size-2 border-t-2 border-r-2 border-foreground" />
        <span className="absolute -bottom-px -left-px size-2 border-b-2 border-l-2 border-foreground" />
        <span className="absolute -right-px -bottom-px size-2 border-r-2 border-b-2 border-foreground" />
        Explore
      </div>
    </div>
  )
}

export default CornerButtonSchematic
