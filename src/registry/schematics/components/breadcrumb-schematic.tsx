export function BreadcrumbSchematic() {
  return (
    <div className="flex w-full max-w-[220px] items-center justify-center gap-2 text-xs select-none">
      <span className="text-muted-foreground">Home</span>
      <span className="text-muted-foreground/50">/</span>
      <span className="text-muted-foreground">UI</span>
      <span className="text-muted-foreground/50">/</span>
      <span className="font-medium text-foreground">Button</span>
    </div>
  )
}

export default BreadcrumbSchematic
