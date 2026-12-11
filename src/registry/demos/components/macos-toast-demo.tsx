import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Info,
  Layers,
  MessageSquare,
  RefreshCw,
  Share2,
  ShieldCheck,
  Terminal,
  Trash2,
} from "lucide-react"
import { useCallback, useEffect, useRef } from "react"

import { useStudioStore } from "@/features/ui-studio/store/studio-store"
import {
  MacOSToastCard,
  MacOSToaster,
  macToast,
  type MacToastMaterial,
  type MacToastPosition,
  type MacToastTheme,
} from "@/registry/animated/macos-toast"
import { Button } from "@/registry/ui/button"

const DEMO_TOASTER_ID = "macos-toast-demo"
const demoToast = macToast.scoped(DEMO_TOASTER_ID)

export function MacOSToastDemo() {
  const customizerValues = useStudioStore((state) => state.customizerValues)

  const position =
    (customizerValues.position as MacToastPosition | undefined) ?? "top-center"
  const material =
    (customizerValues.material as MacToastMaterial | undefined) ?? "frosted"
  const theme = (customizerValues.theme as MacToastTheme | undefined) ?? "auto"
  const expandByDefault =
    typeof customizerValues.expandByDefault === "boolean"
      ? customizerValues.expandByDefault
      : false
  const maxVisible =
    typeof customizerValues.maxVisible === "number"
      ? customizerValues.maxVisible
      : 3
  const soundEnabled =
    typeof customizerValues.soundEnabled === "boolean"
      ? customizerValues.soundEnabled
      : true

  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set())
  const intervalsRef = useRef<Set<ReturnType<typeof setInterval>>>(new Set())

  useEffect(() => {
    const timers = timersRef.current
    const intervals = intervalsRef.current
    return () => {
      timers.forEach((id) => clearTimeout(id))
      intervals.forEach((id) => clearInterval(id))
      timers.clear()
      intervals.clear()
    }
  }, [])

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id)
      fn()
    }, ms)
    timersRef.current.add(id)
  }, [])

  const triggerBuildSuccess = useCallback((silent = false) => {
    demoToast.success("Build Completed", {
      subtitle: "1.4s",
      description:
        "Production bundle deployed to global edge network with zero warnings.",
      timestamp: "just now",
      silent,
    })
  }, [])

  const triggerPromiseSync = useCallback(() => {
    demoToast.promise(
      new Promise<{ time: string }>((resolve) =>
        scheduleTimeout(() => resolve({ time: "1.28s" }), 1800)
      ),
      {
        loading: {
          title: "Syncing Registry...",
          subtitle: "Edge",
          description: "Compiling UI tokens and verifying glass occlusion.",
        },
        success: (data) => ({
          title: "Registry Synced",
          subtitle: data.time,
          description: "All macOS components are live and cached.",
          action: {
            label: "Inspect",
            onClick: () => triggerBuildSuccess(),
          },
          cancel: { label: "Close" },
        }),
        error: () => ({
          title: "Sync Failed",
          description: "Timed out while connecting to remote origin.",
        }),
      }
    )
  }, [scheduleTimeout, triggerBuildSuccess])

  const triggerAirDropTransfer = useCallback(() => {
    const id = `airdrop-${Date.now()}`
    demoToast.playSound("airdrop")

    const startTransfer = () => {
      let pct = 0
      const intervalId = setInterval(() => {
        pct += 25
        if (pct <= 100) {
          demoToast.custom(
            (toastId, stackMeta = {}) => (
              <MacOSToastCard
                toastId={toastId}
                {...stackMeta}
                title="Design_System_v4.fig"
                subtitle="AirDrop"
                description={
                  pct < 100
                    ? "From Phong's MacBook Pro (148 MB)"
                    : "Saved to ~/Downloads/Design_System_v4.fig"
                }
                variant={pct === 100 ? "success" : "info"}
                progress={pct}
                progressLabel="Receiving via AirDrop..."
                progressCompleteLabel="Transfer Complete"
                icon={<Share2 className="size-4 stroke-[2.2]" />}
                action={
                  pct === 100 ? { label: "Open", onClick: () => {} } : undefined
                }
              />
            ),
            { id, duration: pct === 100 ? 5500 : Infinity }
          )
        }
        if (pct >= 100) {
          demoToast.playSound("success")
          clearInterval(intervalId)
          intervalsRef.current.delete(intervalId)
        }
      }, 420)
      intervalsRef.current.add(intervalId)
    }

    demoToast.custom(
      (toastId, stackMeta = {}) => (
        <MacOSToastCard
          toastId={toastId}
          {...stackMeta}
          title="AirDrop File Transfer"
          subtitle="148 MB"
          description="“Phong's MacBook Pro” wants to share Design_System_v4.fig."
          variant="info"
          icon={<Share2 className="size-4 stroke-[2.2]" />}
          action={{
            label: "Accept",
            keepOpen: true,
            onClick: startTransfer,
          }}
          cancel={{ label: "Decline" }}
        />
      ),
      { id, duration: 12000 }
    )
  }, [])

  const triggerExpandableError = useCallback(() => {
    demoToast.show({
      title: "Build Exception",
      subtitle: "Exit 137",
      description:
        "Hydration mismatch detected in <VibrancyCanvas /> renderer.",
      variant: "error",
      duration: 12000,
      expandLabel: "Click to inspect stack trace",
      collapseLabel: "Hide stack trace",
      expandableContent: (
        <div className="space-y-1">
          <div className="flex items-center justify-between font-semibold text-rose-400">
            <span>HydrationError: Text mismatch</span>
            <span>142:18</span>
          </div>
          <p className="opacity-80">
            at renderWithHooks (react-dom.development.js:16305)
          </p>
          <p className="opacity-80">
            at mountIndeterminateComponent (react-dom.js:20074)
          </p>
        </div>
      ),
      action: {
        label: "Retry",
        onClick: triggerPromiseSync,
      },
      cancel: { label: "Ignore" },
    })
  }, [triggerPromiseSync])

  const triggerIMessageReply = useCallback(
    (silent = false, duration = 12000) => {
      demoToast.show({
        title: "Sarah Jenkins",
        subtitle: "iMessage",
        description:
          "The zero-bleed stacked glass looks super crisp now! Ready to ship?",
        variant: "info",
        duration,
        silent,
        icon: <MessageSquare className="size-4 text-white" />,
        replyConfig: {
          buttonLabel: "Reply",
          placeholder: "Reply to Sarah via iMessage...",
          onSend: (msg) => {
            scheduleTimeout(() => {
              demoToast.success("Replied to Sarah", {
                description: `“${msg}” delivered.`,
              })
            }, 180)
          },
        },
        cancel: { label: "Mute" },
      })
    },
    [scheduleTimeout]
  )

  const triggerStackBurst = useCallback(
    (silent = false, duration = 12000) => {
      triggerIMessageReply(true, duration)
      scheduleTimeout(() => {
        demoToast.warning("Memory Pressure Notice", {
          subtitle: "Activity Monitor",
          description:
            "Docker Desktop is currently using 6.4 GB of unified memory.",
          duration,
          silent: true,
        })
      }, 120)
      scheduleTimeout(() => {
        demoToast.show({
          title: "Zero-Bleed Stack Active",
          subtitle: "macOS",
          description:
            "Rear cards hide their text completely so nothing bleeds through the front glass.",
          variant: "success",
          duration,
          silent,
          icon: <ShieldCheck className="size-4 text-white" />,
          action: {
            label: "Sync",
            onClick: triggerPromiseSync,
          },
          cancel: { label: "Later" },
        })
      }, 240)
    },
    [scheduleTimeout, triggerIMessageReply, triggerPromiseSync]
  )

  // Show a default persistent 3-card stack when entering the demo
  useEffect(() => {
    scheduleTimeout(() => {
      triggerStackBurst(true, Infinity)
    }, 250)

    return () => {
      demoToast.dismiss()
    }
  }, [scheduleTimeout, triggerStackBurst])

  return (
    <div className="flex w-full max-w-xl flex-col items-center justify-center gap-6 p-4 text-center sm:p-6">
      <MacOSToaster
        toasterId={DEMO_TOASTER_ID}
        position={position}
        expandByDefault={expandByDefault}
        theme={theme}
        material={material}
        maxVisible={maxVisible}
        soundEnabled={soundEnabled}
      />

      {/* Action Triggers */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          type="button"
          variant="default"
          size="sm"
          onClick={() => triggerStackBurst(false)}
          className="gap-1.5"
        >
          <Layers className="size-3.5" />
          <span>3x Stack Burst</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => triggerBuildSuccess()}
          className="gap-1.5"
        >
          <CheckCircle2 className="size-3.5 text-emerald-500" />
          <span>Build Success</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={triggerAirDropTransfer}
          className="gap-1.5"
        >
          <Share2 className="size-3.5 text-sky-500" />
          <span>AirDrop Transfer</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={triggerExpandableError}
          className="gap-1.5"
        >
          <Terminal className="size-3.5 text-rose-500" />
          <span>Error Trace</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => triggerIMessageReply()}
          className="gap-1.5"
        >
          <MessageSquare className="size-3.5 text-sky-500" />
          <span>iMessage Reply</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={triggerPromiseSync}
          className="gap-1.5"
        >
          <RefreshCw className="size-3.5 text-indigo-500" />
          <span>Promise Sync</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            demoToast.warning("Disk Space Low", {
              subtitle: "Storage",
              description:
                "Macintosh HD has less than 8.2 GB of available space.",
            })
          }
          className="gap-1.5"
        >
          <AlertTriangle className="size-3.5 text-amber-500" />
          <span>Warning</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            demoToast.info("Software Update Ready", {
              subtitle: "macOS 15.4",
              description: "Restart tonight to install security improvements.",
            })
          }
          className="gap-1.5"
        >
          <Info className="size-3.5 text-sky-500" />
          <span>Info</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => demoToast.dismiss()}
          className="gap-1.5 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-3.5" />
          <span>Clear All</span>
        </Button>
      </div>
    </div>
  )
}
