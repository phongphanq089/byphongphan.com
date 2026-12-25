export function TabsSchematic() {
  return (
    <div className="flex w-full max-w-[210px] flex-col gap-2 select-none">
      <div className="grid grid-cols-3 rounded-md bg-muted p-0.5 text-center text-[11px]">
        <span className="rounded-sm bg-background py-1 font-medium text-foreground shadow-2xs">
          Account
        </span>
        <span className="py-1 text-muted-foreground">Security</span>
        <span className="py-1 text-muted-foreground">Billing</span>
      </div>
      <div className="rounded-lg border border-border bg-card p-3">
        <div className="h-1.5 w-20 rounded-sm bg-foreground/75" />
        <div className="mt-2 h-1.5 w-32 rounded-sm bg-muted-foreground/30" />
      </div>
    </div>
  )
}

export default TabsSchematic
