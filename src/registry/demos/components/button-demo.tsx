import { ArrowRight, Plus, Trash2 } from "lucide-react"
import { useState } from "react"

import { Button } from "@/registry/ui/button"

export function ButtonDemo() {
  const [loading, setLoading] = useState(false)

  const handleLoadingClick = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 1600)
  }

  return (
    <div className="flex flex-col items-center justify-center gap-6 p-6">
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">
          <Trash2 />
          Destructive
        </Button>
        <Button variant="destructive-outline">Destructive Outline</Button>
        <Button variant="link">
          Link <ArrowRight />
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
        <Button size="xl" variant="outline">
          XL
        </Button>
        <Button size="icon" variant="outline" aria-label="Add item">
          <Plus />
        </Button>
        <Button loading={loading} onClick={handleLoadingClick}>
          {loading ? "Saving..." : "Click to Load"}
        </Button>
      </div>
    </div>
  )
}

export default ButtonDemo
