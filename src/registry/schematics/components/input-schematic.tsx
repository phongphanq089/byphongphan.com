export function InputSchematic() {
  return (
    <div className="flex w-full max-w-[210px] flex-col gap-1.5 select-none">
      <span className="text-[11px] font-medium text-foreground">Email</span>
      <div className="flex h-8 items-center rounded-md border border-border bg-background px-2.5 text-xs text-muted-foreground">
        <span>you@example.com</span>
        <span className="ml-0.5 h-3.5 w-[1.5px] bg-foreground" />
      </div>
    </div>
  )
}

export default InputSchematic
