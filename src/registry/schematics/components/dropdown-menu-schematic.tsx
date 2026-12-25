export function DropdownMenuSchematic() {
  return (
    <div className="flex w-full max-w-[195px] flex-col items-start gap-1.5 select-none">
      <span className="inline-flex h-7 items-center rounded-md border border-border bg-background px-2.5 text-[11px] font-medium text-foreground">
        Actions
      </span>
      <div className="flex w-full flex-col gap-0.5 rounded-lg border border-border bg-card p-1 shadow-sm">
        <div className="flex items-center justify-between rounded-sm bg-muted px-2 py-1 text-[11px] text-foreground">
          <span>Profile</span>
          <span className="font-mono text-[9px] text-muted-foreground">⌘P</span>
        </div>
        <div className="flex items-center justify-between rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          <span>Settings</span>
          <span className="font-mono text-[9px]">⌘,</span>
        </div>
        <div className="my-0.5 h-px bg-border" />
        <div className="rounded-sm px-2 py-1 text-[11px] text-muted-foreground">
          Sign out
        </div>
      </div>
    </div>
  )
}

export default DropdownMenuSchematic
