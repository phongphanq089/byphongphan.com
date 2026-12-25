import { PanelLeft } from "lucide-react"

export function SidebarToggleSchematic() {
  return (
    <div className="flex h-26 w-full max-w-[210px] overflow-hidden rounded-lg border border-border bg-card select-none">
      <div className="flex w-16 flex-col gap-2 border-r border-border bg-muted/40 p-2">
        <PanelLeft className="size-3.5 text-foreground" />
        <div className="mt-1 space-y-1.5">
          <div className="h-1.5 w-full rounded-sm bg-foreground/70" />
          <div className="h-1.5 w-4/5 rounded-sm bg-muted-foreground/30" />
          <div className="h-1.5 w-3/5 rounded-sm bg-muted-foreground/30" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-2.5">
        <div className="h-2 w-16 rounded-sm bg-foreground/70" />
        <div className="h-1.5 w-full rounded-sm bg-muted-foreground/25" />
        <div className="h-1.5 w-4/5 rounded-sm bg-muted-foreground/20" />
      </div>
    </div>
  )
}

export default SidebarToggleSchematic
