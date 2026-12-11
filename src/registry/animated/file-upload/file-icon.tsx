import { AlertTriangle, Check, Clock, Loader2 } from "lucide-react"

import type { UploadFileItem } from "./types"
import { clamp } from "./utils"

export function FileTypeIcon({
  file,
  size = 38,
  showPreview = true,
}: {
  file: Pick<UploadFileItem, "name" | "ext" | "tint" | "previewUrl">
  size?: number
  showPreview?: boolean
}) {
  if (showPreview && file.previewUrl) {
    return (
      <div
        className="relative shrink-0 overflow-hidden rounded-sm border border-border/70 shadow-2xs"
        style={{ width: size, height: size }}
      >
        <img
          src={file.previewUrl}
          alt={file.name}
          className="size-full object-cover"
        />
        <span
          className="absolute bottom-0.5 left-0.5 rounded px-1 text-[7.5px] font-bold text-white shadow-2xs"
          style={{ backgroundColor: file.tint }}
        >
          {file.ext}
        </span>
      </div>
    )
  }

  return (
    <svg
      className="shrink-0 overflow-visible drop-shadow-xs"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <path
        className="fill-card stroke-border"
        strokeWidth="1.5"
        d="M7.75 4A3.25 3.25 0 0 1 11 .75h16c.121 0 .238.048.323.134l10.793 10.793a.46.46 0 0 1 .134.323v24A3.25 3.25 0 0 1 35 39.25H11A3.25 3.25 0 0 1 7.75 36z"
      />
      <path
        className="fill-card stroke-border"
        strokeWidth="1.5"
        d="M27 .5V8a4 4 0 0 0 4 4h7.5"
      />
      <rect width="29" height="16" x="1" y="18" rx="6.5" fill={file.tint} />
      <text
        x="15.5"
        y="29.1"
        textAnchor="middle"
        fontSize="8.5"
        className="fill-white font-mono font-bold tracking-wider"
      >
        {file.ext}
      </text>
    </svg>
  )
}

export function OdometerRoll({ value }: { value: number }) {
  const s = String(clamp(Math.round(value), 0, 100))

  return (
    <span
      className="inline-flex h-[1.15em] items-center overflow-hidden leading-[1.15] font-semibold tabular-nums"
      aria-label={`${s}%`}
    >
      {s.split("").map((digit, index) => (
        <span
          key={s.length - index}
          className="inline-block h-[1.15em] w-[0.62em] overflow-hidden text-center"
        >
          <span
            className="flex flex-col transition-transform duration-150 ease-out will-change-transform"
            style={{ transform: `translate3d(0, ${-Number(digit)}em, 0)` }}
          >
            {"0123456789".split("").map((num) => (
              <span
                key={num}
                className="flex h-[1.15em] items-center justify-center"
              >
                {num}
              </span>
            ))}
          </span>
        </span>
      ))}
      <span className="ml-0.5">%</span>
    </span>
  )
}

export function FileStatusBadge({ item }: { item: UploadFileItem }) {
  switch (item.status) {
    case "queued":
      return (
        <span className="inline-flex items-center gap-1 rounded-sm border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-amber-600 sm:px-2 sm:text-[11px] dark:text-amber-400">
          <Clock className="size-2.5 shrink-0 sm:size-3" />
          Queued
        </span>
      )
    case "uploading":
      return (
        <span className="inline-flex items-center gap-1 rounded-sm border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-violet-600 tabular-nums sm:px-2 sm:text-[11px] dark:text-violet-400">
          <OdometerRoll value={item.progress} />
          {item.speedMBs > 0 && (
            <span className="text-[9.5px] font-medium opacity-75 sm:text-[10px]">
              · {item.speedMBs.toFixed(1)} MB/s
            </span>
          )}
        </span>
      )
    case "processing":
      return (
        <span className="inline-flex items-center gap-1 rounded-sm border border-purple-500/30 bg-purple-500/10 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-purple-600 sm:px-2 sm:text-[11px] dark:text-purple-400">
          <Loader2 className="size-2.5 shrink-0 animate-spin sm:size-3" />
          Processing
        </span>
      )
    case "reverting":
      return (
        <span className="inline-flex items-center gap-1 rounded-sm border border-orange-500/30 bg-orange-500/10 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-orange-600 sm:px-2 sm:text-[11px] dark:text-orange-400">
          <Loader2 className="size-2.5 shrink-0 animate-spin sm:size-3" />
          Reverting
        </span>
      )
    case "done":
      return (
        <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-emerald-600 sm:px-2 sm:text-[11px] dark:text-emerald-400">
          <Check className="size-2.5 shrink-0 sm:size-3" strokeWidth={2.5} />
          <span>{item.restored ? "Restored" : "Complete"}</span>
          {item.serverId && (
            <span className="hidden font-mono text-[10px] opacity-75 sm:inline">
              [{item.serverId}]
            </span>
          )}
        </span>
      )
    case "error":
      return (
        <span className="inline-flex max-w-full items-center gap-1 rounded-sm border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-rose-600 sm:px-2 sm:text-[11px] dark:text-rose-400">
          <AlertTriangle className="size-2.5 shrink-0 sm:size-3" />
          <span className="truncate">
            {item.errorMessage || "Upload failed"}
          </span>
        </span>
      )
  }
}
