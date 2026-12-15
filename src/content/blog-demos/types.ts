import type { ComponentType } from "react"

export type BlogDemoKind = "comparison" | "single"

export type BlogDemoCategory = "ui" | "animation" | "interaction" | "layout"

export interface BlogDemoEntry {
  id: string
  title: string
  description: string
  category: BlogDemoCategory
  kind: BlogDemoKind
  badLabel?: string
  goodLabel?: string
  badDescription?: string
  goodDescription?: string
  Component?: ComponentType
  BadComponent?: ComponentType
  GoodComponent?: ComponentType
}
