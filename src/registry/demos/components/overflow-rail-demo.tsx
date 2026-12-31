import { ArrowUpRight } from "lucide-react"
import { motion } from "motion/react"
import { useCallback, useRef, useState } from "react"

import {
  OverflowRail,
  OverflowRailContent,
  OverflowRailControls,
  OverflowRailCounter,
  OverflowRailHeader,
  OverflowRailItem,
  OverflowRailNext,
  OverflowRailPrevious,
  OverflowRailProgress,
  OverflowRailViewport,
  type OverflowRailHandle,
} from "@/registry/animated/overflow-rail"
import { cn } from "@/shared/lib/utils"

const CATEGORIES = [
  { label: "All", count: 48 },
  { label: "Navigation", count: 9 },
  { label: "Motion", count: 14 },
  { label: "Interactive", count: 11 },
  { label: "Glass", count: 5 },
  { label: "Media", count: 6 },
  { label: "Forms", count: 8 },
  { label: "Data Display", count: 7 },
  { label: "Layout", count: 5 },
  { label: "Typography", count: 7 },
  { label: "Overlays", count: 4 },
  { label: "Tokens", count: 6 },
]

interface ShelfBlock {
  id: string
  title: string
  category: string
  meta: string
  wireframe:
    | "rail"
    | "command"
    | "wheel"
    | "scrubber"
    | "glass"
    | "gallery"
    | "dock"
    | "upload"
    | "grid"
}

const SHELF_BLOCKS: ShelfBlock[] = [
  {
    id: "b1",
    title: "Overflow Rail",
    category: "Navigation",
    meta: "120fps touch",
    wireframe: "rail",
  },
  {
    id: "b2",
    title: "Command Matrix",
    category: "Motion",
    meta: "Spring ⌘K",
    wireframe: "command",
  },
  {
    id: "b3",
    title: "Ruler Wheel",
    category: "Interactive",
    meta: "Vernier dial",
    wireframe: "wheel",
  },
  {
    id: "b4",
    title: "Kinetic Scrubber",
    category: "Motion",
    meta: "Timeline",
    wireframe: "scrubber",
  },
  {
    id: "b5",
    title: "Glass Surface",
    category: "Glass",
    meta: "WebGL2 SDF",
    wireframe: "glass",
  },
  {
    id: "b6",
    title: "Aperture Gallery",
    category: "Media",
    meta: "Lightbox",
    wireframe: "gallery",
  },
  {
    id: "b7",
    title: "Spatial Dock",
    category: "Layout",
    meta: "Adaptive",
    wireframe: "dock",
  },
  {
    id: "b8",
    title: "Dropzone Tray",
    category: "Forms",
    meta: "Multi-file",
    wireframe: "upload",
  },
  {
    id: "b9",
    title: "Telemetry Grid",
    category: "Data Display",
    meta: "Sparklines",
    wireframe: "grid",
  },
]

const WORKSPACE_TABS = [
  { id: "overview", label: "Overview" },
  { id: "deployments", label: "Deployments", badge: "12" },
  { id: "analytics", label: "Analytics" },
  { id: "logs", label: "Logs", badge: "Live" },
  { id: "storage", label: "Storage" },
  { id: "edge-config", label: "Edge Config" },
  { id: "firewall", label: "Firewall", badge: "3" },
  { id: "domains", label: "Domains" },
  { id: "environment", label: "Environment" },
  { id: "integrations", label: "Integrations" },
  { id: "settings", label: "Settings" },
]

function WireframePreview({ kind }: { kind: ShelfBlock["wireframe"] }) {
  const cls = "h-14 w-full max-w-[152px] text-muted-foreground"

  switch (kind) {
    case "rail":
      return (
        <svg viewBox="0 0 152 56" fill="none" className={cls}>
          <rect
            x="4"
            y="16"
            width="36"
            height="24"
            rx="12"
            fill="currentColor"
            fillOpacity="0.28"
          />
          <rect
            x="46"
            y="16"
            width="44"
            height="24"
            rx="12"
            stroke="currentColor"
            strokeOpacity="0.45"
          />
          <rect
            x="96"
            y="16"
            width="36"
            height="24"
            rx="12"
            stroke="currentColor"
            strokeOpacity="0.3"
          />
          <rect
            x="138"
            y="16"
            width="12"
            height="24"
            rx="6"
            stroke="currentColor"
            strokeOpacity="0.16"
          />
        </svg>
      )
    case "command":
      return (
        <svg viewBox="0 0 152 56" fill="none" className={cls}>
          <rect
            x="14"
            y="4"
            width="124"
            height="48"
            rx="7"
            stroke="currentColor"
            strokeOpacity="0.45"
          />
          <line
            x1="14"
            y1="19"
            x2="138"
            y2="19"
            stroke="currentColor"
            strokeOpacity="0.28"
          />
          <rect
            x="22"
            y="9"
            width="44"
            height="4"
            rx="2"
            fill="currentColor"
            fillOpacity="0.48"
          />
          <rect
            x="22"
            y="25"
            width="108"
            height="9"
            rx="3"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <rect
            x="22"
            y="39"
            width="76"
            height="5"
            rx="2"
            fill="currentColor"
            fillOpacity="0.12"
          />
        </svg>
      )
    case "wheel":
      return (
        <svg viewBox="0 0 152 56" fill="none" className={cls}>
          {[16, 28, 40, 52, 64, 76, 88, 100, 112, 124, 136].map((x, i) => {
            const center = i === 5
            return (
              <line
                key={x}
                x1={x}
                y1={center ? "10" : "20"}
                x2={x}
                y2={center ? "46" : "36"}
                stroke="currentColor"
                strokeWidth={center ? "2.2" : "1.2"}
                strokeLinecap="round"
                strokeOpacity={center ? "0.9" : "0.35"}
              />
            )
          })}
        </svg>
      )
    case "scrubber":
      return (
        <svg viewBox="0 0 152 56" fill="none" className={cls}>
          <rect
            x="14"
            y="11"
            width="72"
            height="7"
            rx="3"
            fill="currentColor"
            fillOpacity="0.35"
          />
          <rect
            x="14"
            y="24"
            width="52"
            height="5"
            rx="2.5"
            fill="currentColor"
            fillOpacity="0.2"
          />
          <rect
            x="14"
            y="35"
            width="62"
            height="5"
            rx="2.5"
            fill="currentColor"
            fillOpacity="0.14"
          />
          {[8, 14, 20, 26, 32, 38, 44, 50].map((y, i) => (
            <line
              key={y}
              x1={i === 3 ? "118" : "128"}
              y1={y}
              x2="140"
              y2={y}
              stroke="currentColor"
              strokeWidth={i === 3 ? "2" : "1.1"}
              strokeOpacity={i === 3 ? "0.85" : "0.35"}
            />
          ))}
        </svg>
      )
    case "glass":
      return (
        <svg viewBox="0 0 152 56" fill="none" className={cls}>
          <rect
            x="20"
            y="8"
            width="112"
            height="40"
            rx="10"
            stroke="currentColor"
            strokeOpacity="0.45"
          />
          <rect
            x="28"
            y="14"
            width="96"
            height="28"
            rx="6"
            fill="currentColor"
            fillOpacity="0.12"
          />
          <line
            x1="34"
            y1="20"
            x2="72"
            y2="20"
            stroke="currentColor"
            strokeOpacity="0.5"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )
    case "gallery":
      return (
        <svg viewBox="0 0 152 56" fill="none" className={cls}>
          <rect
            x="20"
            y="5"
            width="112"
            height="32"
            rx="5"
            stroke="currentColor"
            strokeOpacity="0.45"
          />
          <circle
            cx="38"
            cy="16"
            r="3.5"
            fill="currentColor"
            fillOpacity="0.35"
          />
          <path
            d="M28 32L50 19L70 29L94 15L124 32"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.4"
          />
          <rect
            x="42"
            y="42"
            width="18"
            height="9"
            rx="2"
            fill="currentColor"
            fillOpacity="0.35"
          />
          <rect
            x="66"
            y="42"
            width="18"
            height="9"
            rx="2"
            stroke="currentColor"
            strokeOpacity="0.35"
          />
          <rect
            x="90"
            y="42"
            width="18"
            height="9"
            rx="2"
            stroke="currentColor"
            strokeOpacity="0.25"
          />
        </svg>
      )
    case "dock":
      return (
        <svg viewBox="0 0 152 56" fill="none" className={cls}>
          <rect
            x="12"
            y="6"
            width="128"
            height="44"
            rx="6"
            stroke="currentColor"
            strokeOpacity="0.4"
          />
          <rect
            x="18"
            y="12"
            width="30"
            height="32"
            rx="4"
            fill="currentColor"
            fillOpacity="0.22"
          />
          <rect
            x="56"
            y="15"
            width="70"
            height="6"
            rx="3"
            fill="currentColor"
            fillOpacity="0.25"
          />
          <rect
            x="56"
            y="26"
            width="52"
            height="5"
            rx="2.5"
            fill="currentColor"
            fillOpacity="0.14"
          />
        </svg>
      )
    case "upload":
      return (
        <svg viewBox="0 0 152 56" fill="none" className={cls}>
          <rect
            x="18"
            y="6"
            width="116"
            height="44"
            rx="7"
            stroke="currentColor"
            strokeDasharray="4 3"
            strokeOpacity="0.45"
          />
          <path
            d="M76 36V18M76 18L69 25M76 18L83 25"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 152 56" fill="none" className={cls}>
          <rect
            x="12"
            y="6"
            width="58"
            height="44"
            rx="5"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <rect
            x="76"
            y="6"
            width="64"
            height="20"
            rx="5"
            stroke="currentColor"
            strokeOpacity="0.4"
          />
          <rect
            x="76"
            y="31"
            width="29"
            height="19"
            rx="5"
            stroke="currentColor"
            strokeOpacity="0.35"
          />
          <rect
            x="111"
            y="31"
            width="29"
            height="19"
            rx="5"
            fill="currentColor"
            fillOpacity="0.15"
          />
        </svg>
      )
  }
}

export function OverflowRailDemo() {
  const shelfRef = useRef<OverflowRailHandle>(null)
  const [activeCategory, setActiveCategory] = useState("All")
  const [selectedBlockId, setSelectedBlockId] = useState("b1")
  const [activeTab, setActiveTab] = useState("deployments")

  const handleCategorySelect = useCallback((category: string) => {
    setActiveCategory(category)
    if (category === "All") {
      setSelectedBlockId("b1")
      shelfRef.current?.scrollToItem(0)
      return
    }
    const matchIndex = SHELF_BLOCKS.findIndex((b) => b.category === category)
    if (matchIndex !== -1) {
      setSelectedBlockId(SHELF_BLOCKS[matchIndex].id)
      shelfRef.current?.scrollToItem(matchIndex)
    }
  }, [])

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      {/* Primary Showcase: Filter Chips + Choreographed Registry Shelf */}
      <div className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-5">
        {/* Category Filter Rail */}
        <OverflowRail drag wheelScroll step={0.7}>
          <OverflowRailContent className="gap-0.5">
            <OverflowRailPrevious
              placement="inline"
              variant="ghost"
              size="sm"
              hideWhenDisabled
            />
            <OverflowRailViewport
              fade="both"
              fadeSize={28}
              trackClassName="h-7 gap-1 px-0.5"
            >
              {CATEGORIES.map((item) => {
                const isActive = activeCategory === item.label
                return (
                  <OverflowRailItem key={item.label}>
                    <button
                      type="button"
                      onClick={() => handleCategorySelect(item.label)}
                      className={cn(
                        "relative inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap transition-colors outline-none select-none",
                        "focus-visible:ring-2 focus-visible:ring-ring/50",
                        isActive
                          ? "text-primary-foreground"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="overflowRailShowcaseChip"
                          transition={{
                            type: "spring",
                            stiffness: 460,
                            damping: 34,
                          }}
                          className="absolute inset-0 rounded-full bg-primary"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                      <span
                        className={cn(
                          "relative z-10 font-mono text-[10px] tabular-nums",
                          isActive
                            ? "text-primary-foreground/70"
                            : "text-muted-foreground/70"
                        )}
                      >
                        {item.count}
                      </span>
                    </button>
                  </OverflowRailItem>
                )
              })}
            </OverflowRailViewport>
            <OverflowRailNext
              placement="inline"
              variant="ghost"
              size="sm"
              hideWhenDisabled
            />
          </OverflowRailContent>
        </OverflowRail>

        {/* Registry Card Shelf */}
        <OverflowRail
          ref={shelfRef}
          drag
          wheelScroll
          snap="start"
          step={0.82}
          className="space-y-3.5 border-t border-border pt-4"
        >
          <OverflowRailHeader>
            <span className="font-mono text-[11px] tracking-tight text-muted-foreground">
              Registry Blocks · {SHELF_BLOCKS.length} items
            </span>
            <div className="flex items-center gap-2">
              <OverflowRailCounter className="rounded-sm border border-border bg-background px-2 py-0.5" />
              <OverflowRailControls>
                <OverflowRailPrevious
                  placement="inline"
                  variant="outline"
                  size="sm"
                  hideWhenDisabled={false}
                />
                <OverflowRailNext
                  placement="inline"
                  variant="outline"
                  size="sm"
                  hideWhenDisabled={false}
                />
              </OverflowRailControls>
            </div>
          </OverflowRailHeader>

          <OverflowRailContent>
            <OverflowRailViewport
              fade="both"
              fadeSize={36}
              trackClassName="items-stretch gap-3 px-0.5 py-0.5"
            >
              {SHELF_BLOCKS.map((block, idx) => {
                const active = selectedBlockId === block.id
                return (
                  <OverflowRailItem
                    key={block.id}
                    className="w-[216px] sm:w-[232px]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBlockId(block.id)
                        setActiveCategory(block.category)
                      }}
                      className={cn(
                        "group flex h-full w-full cursor-pointer flex-col overflow-hidden rounded-lg border text-left transition-colors outline-none",
                        "focus-visible:ring-2 focus-visible:ring-ring/50",
                        active
                          ? "border-foreground/35 bg-accent"
                          : "border-border bg-background hover:border-foreground/20"
                      )}
                    >
                      <div className="relative flex h-24 w-full items-center justify-center border-b border-border bg-muted/35 px-4">
                        <WireframePreview kind={block.wireframe} />
                        <span className="absolute top-2 left-2.5 font-mono text-[10px] text-muted-foreground/70">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="absolute top-2 right-2 rounded-sm border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {block.category}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col justify-between p-3">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-[13px] font-semibold tracking-tight text-foreground">
                            {block.title}
                          </h4>
                          <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                        </div>

                        <div className="mt-2.5 flex items-center justify-between font-mono text-[11px]">
                          <span className="text-muted-foreground">
                            {block.meta}
                          </span>
                          <span className="text-foreground/75">
                            {active ? "Selected" : "Inspect"}
                          </span>
                        </div>
                      </div>
                    </button>
                  </OverflowRailItem>
                )
              })}
            </OverflowRailViewport>
          </OverflowRailContent>

          <OverflowRailProgress className="mx-auto max-w-[200px]" />
        </OverflowRail>
      </div>

      {/* Secondary Showcase: Underline Workspace Tabs */}
      <div className="rounded-lg border border-border bg-card px-4 pt-2 pb-4 sm:px-5">
        <OverflowRail drag wheelScroll step={0.72}>
          <OverflowRailContent className="border-b border-border">
            <OverflowRailPrevious
              placement="inline"
              variant="ghost"
              size="sm"
              hideWhenDisabled
              className="mb-0.5"
            />
            <OverflowRailViewport
              fade="both"
              fadeSize={32}
              className="rounded-none"
              trackClassName="gap-0.5"
            >
              {WORKSPACE_TABS.map((tab) => {
                const active = activeTab === tab.id
                return (
                  <OverflowRailItem key={tab.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "relative inline-flex cursor-pointer items-center gap-1.5 px-3 py-2.5 text-[13px] font-medium whitespace-nowrap transition-colors outline-none",
                        "focus-visible:ring-2 focus-visible:ring-ring/50",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span>{tab.label}</span>
                      {tab.badge && (
                        <span className="py-0.2 rounded-sm bg-muted px-1.5 font-mono text-[10px] leading-4 text-muted-foreground">
                          {tab.badge}
                        </span>
                      )}
                      {active && (
                        <motion.span
                          layoutId="overflowRailShowcaseTab"
                          transition={{
                            type: "spring",
                            stiffness: 480,
                            damping: 36,
                          }}
                          className="absolute right-2 bottom-0 left-2 h-[2px] rounded-full bg-foreground"
                        />
                      )}
                    </button>
                  </OverflowRailItem>
                )
              })}
            </OverflowRailViewport>
            <OverflowRailNext
              placement="inline"
              variant="ghost"
              size="sm"
              hideWhenDisabled
              className="mb-0.5"
            />
          </OverflowRailContent>
        </OverflowRail>
      </div>
    </div>
  )
}

export default OverflowRailDemo
