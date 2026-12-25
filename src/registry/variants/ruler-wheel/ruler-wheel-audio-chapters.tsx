import { Pause, Play } from "lucide-react"
import { useEffect, useState } from "react"

import {
  RulerWheelFocusIndicator,
  RulerWheelItem,
  RulerWheelItemCode,
  RulerWheelItemContent,
  RulerWheelItemMeta,
  RulerWheelList,
  RulerWheelNext,
  RulerWheelPrevious,
  RulerWheelRoot,
  RulerWheelViewport,
} from "@/registry/animated/ruler-wheel"
import { Button } from "@/registry/ui/button"

const TOTAL_DURATION_SEC = 1440

const CHAPTERS = [
  {
    value: "ch-1",
    code: "01",
    title: "Tactile Restraint",
    startSec: 0,
    timestamp: "00:00",
    summary:
      "Why removing visual chrome lets typography and physical cadence carry the interface.",
  },
  {
    value: "ch-2",
    code: "02",
    title: "Zero-Layout Springs",
    startSec: 258,
    timestamp: "04:18",
    summary:
      "Keeping requestAnimationFrame strictly inside transform and opacity for 120Hz displays.",
  },
  {
    value: "ch-3",
    code: "03",
    title: "Pointer Capture Timing",
    startSec: 582,
    timestamp: "09:42",
    summary:
      "Deferring pointer capture past 6px so native links and gestures never fight each other.",
  },
  {
    value: "ch-4",
    code: "04",
    title: "Pre-Baked Web Audio",
    startSec: 855,
    timestamp: "14:15",
    summary:
      "Synthesizing mechanical detents with a single cached noise buffer and zero GC churn.",
  },
  {
    value: "ch-5",
    code: "05",
    title: "Reduced Motion",
    startSec: 1170,
    timestamp: "19:30",
    summary:
      "Honoring reduced motion preferences and full keyboard navigation across wheel primitives.",
  },
]

function formatSeconds(sec: number): string {
  const mins = Math.floor(sec / 60)
  const secs = sec % 60
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

export function RulerWheelAudioChapters() {
  const [activeChapter, setActiveChapter] = useState(CHAPTERS[1])
  const [playing, setPlaying] = useState(false)
  const [elapsedSec, setElapsedSec] = useState(CHAPTERS[1].startSec)

  useEffect(() => {
    if (!playing) return
    const interval = setInterval(() => {
      setElapsedSec((prev) => (prev >= TOTAL_DURATION_SEC ? 0 : prev + 1))
    }, 1000)
    return () => clearInterval(interval)
  }, [playing])

  const progressPct = Math.min(100, (elapsedSec / TOTAL_DURATION_SEC) * 100)

  return (
    <div className="grid w-full max-w-2xl grid-cols-1 overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-[1fr_320px]">
      {/* Left Episode Summary & Playback Control */}
      <div className="flex flex-col justify-between gap-6 border-b border-border bg-background p-6 sm:border-r sm:border-b-0">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
            <span>EPISODE 14 · CHAPTER {activeChapter.code}</span>
            <span className="tabular-nums">{formatSeconds(elapsedSec)}</span>
          </div>
          <h3 className="text-xl font-semibold tracking-tight text-foreground">
            {activeChapter.title}
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {activeChapter.summary}
          </p>
        </div>

        <div className="space-y-3 border-t border-border/70 pt-4">
          <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-foreground transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <Button
              onClick={() => setPlaying((p) => !p)}
              shape="pill"
              size="sm"
              variant="default"
            >
              {playing ? <Pause /> : <Play />}
              {playing ? "Pause Chapter" : "Play Chapter"}
            </Button>
            <span className="font-mono text-[11px] text-muted-foreground">
              {playing ? "PLAYING" : "PAUSED"}
            </span>
          </div>
        </div>
      </div>

      {/* Right Linear Chapter Scrubber */}
      <div className="flex flex-col justify-between bg-card p-3">
        <RulerWheelRoot
          activeOffset={10}
          curve="flat"
          defaultValue={activeChapter.value}
          infinite={false}
          itemSpacing={42}
          onValueChange={(val) => {
            const found = CHAPTERS.find((c) => c.value === val)
            if (found) {
              setActiveChapter(found)
              setElapsedSec(found.startSec)
            }
          }}
          rulerSide="left"
          sound="wheel"
          visibleRange={2.6}
        >
          <RulerWheelViewport className="h-[220px]">
            <RulerWheelFocusIndicator variant="chevron" />
            <RulerWheelList aria-label="Podcast chapters">
              {CHAPTERS.map((ch) => (
                <RulerWheelItem key={ch.value} value={ch.value}>
                  <RulerWheelItemCode>{ch.code}</RulerWheelItemCode>
                  <RulerWheelItemContent>
                    <span className="truncate text-sm font-medium text-muted-foreground/70 transition-colors group-hover:text-foreground group-data-active:text-foreground">
                      {ch.title}
                    </span>
                  </RulerWheelItemContent>
                  <RulerWheelItemMeta>{ch.timestamp}</RulerWheelItemMeta>
                </RulerWheelItem>
              ))}
            </RulerWheelList>
          </RulerWheelViewport>

          <div className="mt-2 flex items-center justify-end gap-1 border-t border-border/60 pt-2">
            <RulerWheelPrevious />
            <RulerWheelNext />
          </div>
        </RulerWheelRoot>
      </div>
    </div>
  )
}

export default RulerWheelAudioChapters
