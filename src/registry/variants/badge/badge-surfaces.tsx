import { Badge } from "@/registry/ui/badge"

export function BadgeSurfaces() {
  return (
    <div className="flex w-full max-w-full flex-col items-center justify-center gap-8 p-6 sm:p-10">
      <div className="flex flex-col items-center gap-1.5 text-center">
        <span className="font-mono text-xs text-muted-foreground uppercase">
          Surface & Semantic Variants
        </span>
        <p className="text-xs text-muted-foreground">
          Soft, surface, solid, and outline styles alongside semantic color
          tokens.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Badge variant="soft">Soft</Badge>
        <Badge variant="surface">Surface</Badge>
        <Badge variant="solid">Solid</Badge>
        <Badge variant="outline">Outline</Badge>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Badge variant="default">Default</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="subtle">Subtle</Badge>
        <Badge variant="success">Success</Badge>
        <Badge variant="warning">Warning</Badge>
        <Badge variant="destructive">Destructive</Badge>
        <Badge variant="info">Info</Badge>
        <Badge variant="ghost">Ghost</Badge>
        <Badge variant="link">Link</Badge>
      </div>
    </div>
  )
}

export default BadgeSurfaces
