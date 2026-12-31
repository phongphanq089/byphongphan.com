import type { HTMLAttributes, ReactNode, Ref } from "react"

import { cn } from "@/shared/lib/utils"

import { DeviceScreenMedia, type DeviceMediaProps } from "./shared"

export const tabletFrameVariants = {
  spaceGray: {
    frame: "bg-linear-to-b from-[#7a7a7f] to-[#525256]",
    button: "bg-[#3d3d41]",
  },
  spaceBlack: {
    frame: "bg-linear-to-b from-[#45454a] to-[#232326]",
    button: "bg-[#141416]",
  },
  silver: {
    frame: "bg-linear-to-b from-[#f4f4f6] to-[#dcdce0]",
    button: "bg-[#c9c9cd]",
  },
  starlight: {
    frame: "bg-linear-to-b from-[#f4ecdc] to-[#e3d7bd]",
    button: "bg-[#cfc19f]",
  },
  blue: {
    frame: "bg-linear-to-b from-[#b3d0e6] to-[#87afcf]",
    button: "bg-[#6c93b3]",
  },
  purple: {
    frame: "bg-linear-to-b from-[#d0c0e0] to-[#ac99c5]",
    button: "bg-[#8f7aa8]",
  },
  pink: {
    frame: "bg-linear-to-b from-[#f2d2d7] to-[#e1b1b9]",
    button: "bg-[#c88f98]",
  },
  yellow: {
    frame: "bg-linear-to-b from-[#f6e29a] to-[#ecc95d]",
    button: "bg-[#d1ab3d]",
  },
} as const

export type TabletFrameVariant = keyof typeof tabletFrameVariants
export type TabletOrientation = "portrait" | "landscape"

// iPad Air 11" proportions: 247.6 x 178.5 mm.
const IPAD_PORTRAIT_ASPECT = 178.5 / 247.6
const IPAD_LANDSCAPE_ASPECT = 247.6 / 178.5

export interface TabletMockupProps
  extends HTMLAttributes<HTMLDivElement>, DeviceMediaProps {
  /** Aluminum frame finish. */
  variant?: TabletFrameVariant
  /** Device orientation. */
  orientation?: TabletOrientation
  /** Fraction of frame height to show (0–1). Crops from the top when `< 1`. */
  visibleRatio?: number
  /** Show or hide the front camera lens. */
  showCamera?: boolean
  ref?: Ref<HTMLDivElement>
}

function TabletHardwareButtons({
  frame,
  orientation,
}: {
  frame: (typeof tabletFrameVariants)[TabletFrameVariant]
  orientation: TabletOrientation
}) {
  if (orientation === "landscape") {
    return (
      <>
        {/* Top-left volume up */}
        <div
          className={cn(
            "absolute -top-[3px] left-[13%] h-[3px] w-[7%] rounded-t-[2px]",
            frame.button
          )}
          aria-hidden="true"
        />
        {/* Top-left volume down */}
        <div
          className={cn(
            "absolute -top-[3px] left-[22%] h-[3px] w-[7%] rounded-t-[2px]",
            frame.button
          )}
          aria-hidden="true"
        />
        {/* Right-edge power button */}
        <div
          className={cn(
            "absolute top-[16%] -right-[3px] h-[15%] w-[3px] rounded-r-[2px]",
            frame.button
          )}
          aria-hidden="true"
        />
      </>
    )
  }

  return (
    <>
      {/* Volume up */}
      <div
        className={cn(
          "absolute -top-[3px] left-[13%] h-[3px] w-[9%] rounded-t-[2px]",
          frame.button
        )}
        aria-hidden="true"
      />
      {/* Volume down */}
      <div
        className={cn(
          "absolute -top-[3px] left-[24%] h-[3px] w-[9%] rounded-t-[2px]",
          frame.button
        )}
        aria-hidden="true"
      />
      {/* Power button */}
      <div
        className={cn(
          "absolute -top-[3px] right-[16%] h-[3px] w-[16%] rounded-t-[2px]",
          frame.button
        )}
        aria-hidden="true"
      />
    </>
  )
}

function TabletScreen({
  src,
  videoSrc,
  autoPlay,
  label,
  children,
  showCamera,
  orientation,
}: {
  src?: string
  videoSrc?: string
  autoPlay: boolean
  label?: string
  children?: ReactNode
  showCamera: boolean
  orientation: TabletOrientation
}) {
  return (
    <div className="relative isolate h-full w-full overflow-clip rounded-[1.9rem] bg-black">
      <div className="absolute inset-[7px] overflow-clip rounded-[1.5rem] bg-neutral-100 dark:bg-neutral-900">
        <DeviceScreenMedia
          src={src}
          videoSrc={videoSrc}
          autoPlay={autoPlay}
          label={label}
        />

        {children != null && (
          <div className="relative z-10 h-full w-full">{children}</div>
        )}

        {/* Subtle glass reflection */}
        <div
          className="pointer-events-none absolute inset-0 z-10 bg-linear-to-tr from-white/0 via-white/[0.06] to-white/0"
          aria-hidden="true"
        />

        {showCamera ? (
          <div
            className={cn(
              "pointer-events-none absolute z-20 flex h-[7px] w-[7px] items-center justify-center rounded-full bg-[#151517] ring-[3px] ring-black/5",
              orientation === "landscape"
                ? "top-[10px] left-1/2 -translate-x-1/2"
                : "top-[10px] left-1/2 -translate-x-1/2"
            )}
            aria-hidden="true"
          >
            <div className="h-[2.5px] w-[2.5px] rounded-full bg-[#3a4a5c]" />
          </div>
        ) : null}
      </div>
    </div>
  )
}

export function TabletMockup({
  ref,
  className,
  children,
  src,
  videoSrc,
  autoPlay = true,
  variant = "silver",
  orientation = "portrait",
  visibleRatio = 1,
  showCamera = true,
  style,
  "aria-label": label,
  ...props
}: TabletMockupProps) {
  const frame = tabletFrameVariants[variant]
  const ratio = Math.min(1, Math.max(0.15, visibleRatio))
  const isCropped = ratio < 1
  const aspect =
    orientation === "landscape" ? IPAD_LANDSCAPE_ASPECT : IPAD_PORTRAIT_ASPECT

  const frameClassName = cn(
    "relative w-full rounded-[2.1rem] p-[4px] shadow-2xl ring-1 shadow-black/25 ring-black/10",
    frame.frame
  )

  if (!isCropped) {
    return (
      <div
        ref={ref}
        data-slot="tablet-mockup"
        data-variant={variant}
        data-orientation={orientation}
        className={cn(frameClassName, className)}
        style={{ aspectRatio: aspect, ...style }}
        aria-label={videoSrc ? undefined : label}
        {...props}
      >
        <TabletHardwareButtons frame={frame} orientation={orientation} />
        <TabletScreen
          src={src}
          videoSrc={videoSrc}
          autoPlay={autoPlay}
          label={label}
          showCamera={showCamera}
          orientation={orientation}
        >
          {children}
        </TabletScreen>
      </div>
    )
  }

  return (
    <div
      ref={ref}
      data-slot="tablet-mockup"
      data-variant={variant}
      data-orientation={orientation}
      data-visible-ratio={ratio}
      className={cn("relative w-full overflow-hidden", className)}
      style={{
        aspectRatio: aspect / ratio,
        ...style,
      }}
      aria-label={videoSrc ? undefined : label}
      {...props}
    >
      {/* Frame + screen clipped from top */}
      <div className="absolute inset-0 right-[4px] left-[4px] overflow-hidden">
        <div
          className={cn(frameClassName, "w-full shrink-0")}
          style={{ height: `${100 / ratio}%` }}
        >
          <TabletScreen
            src={src}
            videoSrc={videoSrc}
            autoPlay={autoPlay}
            label={label}
            showCamera={showCamera}
            orientation={orientation}
          >
            {children}
          </TabletScreen>
        </div>
      </div>

      {/* Hardware buttons outside clip layer */}
      <div
        className="pointer-events-none absolute top-0 right-[4px] left-[4px] z-10"
        style={{ height: `${100 / ratio}%` }}
      >
        <TabletHardwareButtons frame={frame} orientation={orientation} />
      </div>
    </div>
  )
}
