import { Copy } from "lucide-react"

export function CodeBlockSchematic() {
  return (
    <div className="flex w-full max-w-[215px] flex-col overflow-hidden rounded-lg border border-border bg-card select-none">
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
        <span className="font-mono text-[10px] text-muted-foreground">
          button.tsx
        </span>
        <Copy className="size-3 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-1 p-3 font-mono text-[10px] leading-relaxed">
        <div className="flex gap-2.5">
          <span className="text-muted-foreground/50">1</span>
          <span className="text-foreground">
            export function Button() &#123;
          </span>
        </div>
        <div className="flex gap-2.5">
          <span className="text-muted-foreground/50">2</span>
          <span className="pl-2 text-muted-foreground">
            return &lt;button /&gt;
          </span>
        </div>
        <div className="flex gap-2.5">
          <span className="text-muted-foreground/50">3</span>
          <span className="text-foreground">&#125;</span>
        </div>
      </div>
    </div>
  )
}

export default CodeBlockSchematic
