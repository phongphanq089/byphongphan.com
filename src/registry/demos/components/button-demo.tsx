import { ArrowRight, Plus, Trash2 } from "lucide-react"

import { Button } from "@/registry/ui/button"

export function ButtonDemo() {
  return (
    <div className="flex flex-col items-center justify-center gap-5 p-6">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">
          <Trash2 className="size-3.5" />
          Destructive
        </Button>
        <Button variant="link">
          Link <ArrowRight className="size-3.5" />
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button size="xs" variant="outline">
          XS
        </Button>
        <Button size="sm" variant="outline">
          Small
        </Button>
        <Button size="default" variant="outline">
          Default
        </Button>
        <Button size="lg" variant="outline">
          Large
        </Button>
        <Button size="icon" variant="outline" aria-label="Add item">
          <Plus className="size-4" />
        </Button>
      </div>
    </div>
  )
}

export default ButtonDemo
