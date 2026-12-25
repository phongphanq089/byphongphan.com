export function DrawerSchematic() {
  return (
    <div className="relative flex h-28 w-full max-w-[205px] flex-col justify-end overflow-hidden rounded-lg border border-border bg-muted/40 select-none">
      <div className="flex flex-col gap-2 rounded-t-lg border-t border-border bg-card px-3.5 pt-2 pb-3 shadow-sm">
        <div className="mx-auto h-1 w-8 rounded-full bg-border" />
        <div className="text-xs font-medium text-foreground">Edit profile</div>
        <div className="h-6 rounded-md border border-border bg-background px-2 font-mono text-[10px] leading-6 text-muted-foreground">
          phong@byphongphan.com
        </div>
      </div>
    </div>
  )
}

export default DrawerSchematic
