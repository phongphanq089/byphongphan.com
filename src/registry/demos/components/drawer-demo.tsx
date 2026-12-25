import { useState } from "react"
import { MinusIcon, PlusIcon } from "lucide-react"

import { Button } from "@/registry/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/ui/drawer"

const SNAP_POINTS = [0.35, 0.7, 1]
const INSET_POSITIONS = ["right", "left", "top", "bottom"] as const

export function DrawerDemo() {
  const [goal, setGoal] = useState(350)
  const [snapPoint, setSnapPoint] = useState<number | string | null>(
    SNAP_POINTS[0]
  )

  function adjustGoal(adjustment: number) {
    setGoal((prev) => Math.max(200, Math.min(400, prev + adjustment)))
  }

  return (
    <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-6 p-6">
      {/* Patterns */}
      <div className="flex flex-col items-center gap-2.5">
        <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Drawer Patterns
        </span>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {/* Default Bottom Sheet */}
          <Drawer>
            <DrawerTrigger render={<Button variant="outline" />}>
              Default Sheet
            </DrawerTrigger>
            <DrawerPopup showBar>
              <div className="mx-auto w-full max-w-sm">
                <DrawerHeader>
                  <DrawerTitle>Move Goal</DrawerTitle>
                  <DrawerDescription>
                    Set your daily activity goal.
                  </DrawerDescription>
                </DrawerHeader>
                <DrawerPanel className="p-4 pb-0">
                  <div className="flex items-center justify-center space-x-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-8 shrink-0 rounded-full"
                      onClick={() => adjustGoal(-10)}
                      disabled={goal <= 200}
                    >
                      <MinusIcon className="size-4" />
                      <span className="sr-only">Decrease</span>
                    </Button>
                    <div className="flex-1 text-center">
                      <div className="text-6xl font-bold tracking-tighter">
                        {goal}
                      </div>
                      <div className="text-[0.70rem] text-muted-foreground uppercase">
                        Calories/day
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-8 shrink-0 rounded-full"
                      onClick={() => adjustGoal(10)}
                      disabled={goal >= 400}
                    >
                      <PlusIcon className="size-4" />
                      <span className="sr-only">Increase</span>
                    </Button>
                  </div>
                  <div className="mt-4 flex h-[90px] w-full items-end justify-between gap-1 rounded-md bg-muted/40 p-2">
                    {[40, 65, 80, 55, 90, 70, 85].map((val, idx) => (
                      <div
                        key={idx}
                        className="w-full rounded bg-primary/20 transition-all hover:bg-primary/40"
                        style={{ height: `${val}%` }}
                      />
                    ))}
                  </div>
                </DrawerPanel>
                <DrawerFooter variant="bare">
                  <Button>Submit</Button>
                  <DrawerClose render={<Button variant="outline" />}>
                    Cancel
                  </DrawerClose>
                </DrawerFooter>
              </div>
            </DrawerPopup>
          </Drawer>

          {/* Straight Corners */}
          <Drawer>
            <DrawerTrigger render={<Button variant="outline" />}>
              Straight Corners
            </DrawerTrigger>
            <DrawerPopup variant="straight" showBar>
              <div className="mx-auto w-full max-w-md">
                <DrawerHeader>
                  <DrawerTitle>Straight Corners</DrawerTitle>
                  <DrawerDescription>
                    A minimalist, architectural drawer style with zero radius
                    and no nested scaling.
                  </DrawerDescription>
                </DrawerHeader>
                <DrawerPanel>
                  <div className="flex flex-col gap-3 text-sm text-muted-foreground">
                    <p>
                      The straight variant disables corner rounding and nested
                      drawer scale transforms, presenting a pure flush
                      rectangular sheet ideal for terminal, editorial, or
                      modernist designs.
                    </p>
                    <div className="rounded-none border border-border bg-muted/50 p-4 font-mono text-xs">
                      variant=&quot;straight&quot;
                    </div>
                  </div>
                </DrawerPanel>
                <DrawerFooter variant="bare">
                  <DrawerClose render={<Button variant="outline" />}>
                    Close
                  </DrawerClose>
                </DrawerFooter>
              </div>
            </DrawerPopup>
          </Drawer>

          {/* Scrollable Content */}
          <Drawer>
            <DrawerTrigger render={<Button variant="outline" />}>
              Scrollable Content
            </DrawerTrigger>
            <DrawerPopup showBar>
              <div className="mx-auto w-full max-w-lg">
                <DrawerHeader>
                  <DrawerTitle>Scrollable Content</DrawerTitle>
                  <DrawerDescription>
                    Built-in smooth scrolling with automatic scroll fade
                    indicators.
                  </DrawerDescription>
                </DrawerHeader>
                <DrawerPanel className="max-h-[60vh]">
                  <div className="flex flex-col gap-2">
                    {Array.from({ length: 48 }, (_, i) => `box-${i}`).map(
                      (key) => (
                        <div
                          className="flex h-12 shrink-0 items-center justify-between rounded-xl border border-border bg-muted/40 px-4 font-mono text-xs text-muted-foreground"
                          key={key}
                        >
                          <span>Item {key}</span>
                          <span className="size-2 rounded-full bg-primary/40" />
                        </div>
                      )
                    )}
                  </div>
                </DrawerPanel>
                <DrawerFooter variant="bare">
                  <DrawerClose render={<Button variant="outline" />}>
                    Done
                  </DrawerClose>
                </DrawerFooter>
              </div>
            </DrawerPopup>
          </Drawer>

          {/* Nested Drawers */}
          <Drawer>
            <DrawerTrigger render={<Button variant="outline" />}>
              Nested Drawers
            </DrawerTrigger>
            <DrawerPopup showBar>
              <DrawerHeader className="text-center">
                <DrawerTitle>First step</DrawerTitle>
                <DrawerDescription>
                  This is the first step. Tap the button below to continue to
                  the next screen.
                </DrawerDescription>
              </DrawerHeader>
              <DrawerFooter
                className="justify-center sm:justify-center"
                variant="bare"
              >
                <DrawerClose render={<Button variant="ghost" />}>
                  Cancel
                </DrawerClose>
                <Drawer>
                  <DrawerTrigger render={<Button variant="outline" />}>
                    Continue
                  </DrawerTrigger>
                  <DrawerPopup showBar>
                    <DrawerHeader className="text-center">
                      <DrawerTitle>Second step</DrawerTitle>
                      <DrawerDescription>
                        You&apos;ve reached the second step. Tap the button
                        below to continue to the next screen.
                      </DrawerDescription>
                    </DrawerHeader>
                    <DrawerPanel>
                      <div className="flex justify-center">
                        <div className="size-48 shrink-0 rounded-xl border bg-muted" />
                      </div>
                    </DrawerPanel>
                    <DrawerFooter
                      className="justify-center sm:justify-center"
                      variant="bare"
                    >
                      <DrawerClose render={<Button variant="ghost" />}>
                        Back
                      </DrawerClose>
                      <Drawer>
                        <DrawerTrigger render={<Button variant="outline" />}>
                          Continue
                        </DrawerTrigger>
                        <DrawerPopup showBar>
                          <DrawerHeader className="text-center">
                            <DrawerTitle>Third step</DrawerTitle>
                            <DrawerDescription>
                              You&apos;ve reached the final step. You can close
                              this drawer or go back.
                            </DrawerDescription>
                          </DrawerHeader>
                          <DrawerPanel>
                            <div className="flex justify-center">
                              <div className="size-32 shrink-0 rounded-full border bg-muted" />
                            </div>
                          </DrawerPanel>
                        </DrawerPopup>
                      </Drawer>
                    </DrawerFooter>
                  </DrawerPopup>
                </Drawer>
              </DrawerFooter>
            </DrawerPopup>
          </Drawer>

          {/* Snap Points */}
          <Drawer
            snapPoints={SNAP_POINTS}
            snapPoint={snapPoint}
            onSnapPointChange={setSnapPoint}
          >
            <DrawerTrigger render={<Button variant="outline" />}>
              Snap Points (35%, 70%, 100%)
            </DrawerTrigger>
            <DrawerPopup showBar>
              <div className="mx-auto w-full max-w-lg">
                <DrawerHeader>
                  <DrawerTitle>Multiple Snap Points</DrawerTitle>
                  <DrawerDescription>
                    Drag the drawer or select a preset snap point below.
                  </DrawerDescription>
                </DrawerHeader>
                <DrawerPanel className="space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">
                      Presets:
                    </span>
                    <div className="flex gap-2">
                      {SNAP_POINTS.map((point) => (
                        <Button
                          key={point}
                          size="sm"
                          variant={snapPoint === point ? "default" : "outline"}
                          onClick={() => setSnapPoint(point)}
                        >
                          {Math.round(point * 100)}%
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-muted/30 p-4">
                    <div className="space-y-1 font-mono text-xs text-muted-foreground">
                      <div>
                        Active Snap Point:{" "}
                        <span className="font-semibold text-foreground">
                          {typeof snapPoint === "number"
                            ? `${Math.round(snapPoint * 100)}%`
                            : String(snapPoint)}
                        </span>
                      </div>
                      <div>Configured Points: [0.35, 0.7, 1.0]</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {Array.from({ length: 8 }, (_, i) => (
                      <div
                        key={i}
                        className="flex h-10 items-center justify-between rounded-lg border border-border/60 bg-card px-3 text-sm text-card-foreground"
                      >
                        <span>Activity stream event #{i + 1}</span>
                        <span className="text-xs text-muted-foreground">
                          Just now
                        </span>
                      </div>
                    ))}
                  </div>
                </DrawerPanel>
                <DrawerFooter variant="bare">
                  <DrawerClose render={<Button variant="outline" />}>
                    Close
                  </DrawerClose>
                </DrawerFooter>
              </div>
            </DrawerPopup>
          </Drawer>

          {/* Max Width Popup */}
          <Drawer>
            <DrawerTrigger render={<Button variant="outline" />}>
              Max Width Popup
            </DrawerTrigger>
            <DrawerPopup className="mx-auto max-w-lg sm:border-x" showBar>
              <DrawerHeader>
                <DrawerTitle>Centered Max-Width Drawer</DrawerTitle>
                <DrawerDescription>
                  The entire DrawerPopup sheet is constrained to a maximum width
                  on desktop.
                </DrawerDescription>
              </DrawerHeader>
              <DrawerPanel className="space-y-4">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Instead of stretching the entire bottom sheet across
                  ultra-wide monitors, the whole <code>DrawerPopup</code> is
                  capped with{" "}
                  <code>
                    className=&quot;mx-auto max-w-lg sm:border-x&quot;
                  </code>
                  .
                </p>

                <div className="rounded-lg border border-border bg-muted/40 p-3 font-mono text-xs">
                  &lt;DrawerPopup className=&quot;mx-auto max-w-lg
                  sm:border-x&quot; showBar&gt;
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="rounded-md border border-border/80 bg-card p-3">
                    <div className="text-xs text-muted-foreground">
                      Mobile (&lt; 512px)
                    </div>
                    <div className="text-sm font-semibold">
                      Full Screen Width
                    </div>
                  </div>
                  <div className="rounded-md border border-border/80 bg-card p-3">
                    <div className="text-xs text-muted-foreground">
                      Desktop (≥ 512px)
                    </div>
                    <div className="text-sm font-semibold">
                      Max 32rem (512px)
                    </div>
                  </div>
                </div>
              </DrawerPanel>
              <DrawerFooter variant="bare">
                <Button className="w-full sm:w-auto">Confirm</Button>
                <DrawerClose
                  render={
                    <Button variant="outline" className="w-full sm:w-auto" />
                  }
                >
                  Cancel
                </DrawerClose>
              </DrawerFooter>
            </DrawerPopup>
          </Drawer>
        </div>
      </div>

      {/* Inset Floating (4 Edges) */}
      <div className="flex flex-col items-center gap-2.5">
        <span className="font-mono text-[11px] font-medium text-muted-foreground uppercase">
          Inset Floating (4 Edges)
        </span>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {INSET_POSITIONS.map((position) => (
            <Drawer key={position} position={position}>
              <DrawerTrigger
                render={<Button variant="outline" className="capitalize" />}
              >
                Inset {position}
              </DrawerTrigger>
              <DrawerPopup variant="inset">
                <DrawerHeader>
                  <DrawerTitle className="capitalize">
                    Inset {position}
                  </DrawerTitle>
                </DrawerHeader>
                <DrawerPanel>
                  <p className="text-sm text-muted-foreground">
                    Floating inset drawer anchored to the {position} edge.
                  </p>
                </DrawerPanel>
              </DrawerPopup>
            </Drawer>
          ))}
        </div>
      </div>
    </div>
  )
}

export default DrawerDemo
