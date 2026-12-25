export function LineNavSchematic() {
  return (
    <div className="flex w-full max-w-[215px] items-center justify-center border-b border-border select-none">
      <div className="flex items-center gap-5 text-xs">
        <span className="relative py-2 font-medium text-foreground">
          Overview
          <span className="absolute right-0 -bottom-px left-0 h-[2px] bg-foreground" />
        </span>
        <span className="py-2 text-muted-foreground">Docs</span>
        <span className="py-2 text-muted-foreground">Pricing</span>
      </div>
    </div>
  )
}

export default LineNavSchematic
