export function FieldSchematic() {
  return (
    <div className="flex w-full max-w-[210px] flex-col gap-1.5 select-none">
      <span className="text-[11px] font-medium text-foreground">Username</span>
      <div className="flex h-8 items-center rounded-md border border-border bg-background px-2.5 text-xs text-foreground">
        phongphan
      </div>
      <span className="text-[10px] text-muted-foreground">
        Public handle on your profile.
      </span>
    </div>
  )
}

export default FieldSchematic
