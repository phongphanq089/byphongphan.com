import { createFileRoute } from "@tanstack/react-router"

import { ShowcaseGlass } from "@/showcases"

export const Route = createFileRoute("/showcase")({
  component: ShowcaseGlass,
})
