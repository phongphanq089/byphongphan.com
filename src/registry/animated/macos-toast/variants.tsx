import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react"
import type { ReactNode } from "react"

import type { MacToastMaterial, MacToastTheme, MacToastVariant } from "./types"

export interface MacToastVariantConfig {
  glow: string
  badgeBg: string
  badgeBorder: string
  iconColor: string
  defaultIcon: ReactNode
}

export const MAC_TOAST_VARIANT_STYLES: Record<
  MacToastVariant,
  MacToastVariantConfig
> = {
  default: {
    glow: "bg-zinc-400/20",
    badgeBg: "bg-gradient-to-b from-zinc-600 to-zinc-800",
    badgeBorder: "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.35)]",
    iconColor: "text-white",
    defaultIcon: <Sparkles className="size-4 stroke-[2.2]" />,
  },
  success: {
    glow: "bg-emerald-500/28",
    badgeBg: "bg-gradient-to-b from-emerald-400 to-emerald-600",
    badgeBorder: "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5)]",
    iconColor: "text-white",
    defaultIcon: <CheckCircle2 className="size-4 stroke-[2.2]" />,
  },
  error: {
    glow: "bg-rose-500/32",
    badgeBg: "bg-gradient-to-b from-rose-400 to-rose-600",
    badgeBorder: "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5)]",
    iconColor: "text-white",
    defaultIcon: <XCircle className="size-4 stroke-[2.2]" />,
  },
  warning: {
    glow: "bg-amber-500/28",
    badgeBg: "bg-gradient-to-b from-amber-400 to-amber-600",
    badgeBorder: "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5)]",
    iconColor: "text-white",
    defaultIcon: <AlertTriangle className="size-4 stroke-[2.2]" />,
  },
  info: {
    glow: "bg-sky-500/28",
    badgeBg: "bg-gradient-to-b from-sky-400 to-blue-600",
    badgeBorder: "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5)]",
    iconColor: "text-white",
    defaultIcon: <Info className="size-4 stroke-[2.2]" />,
  },
  loading: {
    glow: "bg-indigo-500/28",
    badgeBg: "bg-gradient-to-b from-indigo-400 to-indigo-600",
    badgeBorder: "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.45)]",
    iconColor: "text-white",
    defaultIcon: (
      <Loader2 className="size-4 animate-spin stroke-[2.2] motion-reduce:animate-none" />
    ),
  },
}

/**
 * Picks classes for an explicit `light`/`dark` override or Tailwind `dark:` auto mode.
 */
export function selectTone(
  theme: MacToastTheme,
  light: string,
  dark: string,
  auto: string
): string {
  if (theme === "light") return light
  if (theme === "dark") return dark
  return auto
}

export function getToastSurfaceClasses(
  material: MacToastMaterial,
  theme: MacToastTheme,
  isFrontStacked: boolean,
  isCollapsedBehind: boolean
): string {
  if (material === "solid") {
    const surface = selectTone(
      theme,
      "bg-white text-zinc-900 border-black/[0.11] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.16),0_4px_12px_-2px_rgba(0,0,0,0.07),inset_0_1px_0_0_rgba(255,255,255,1)]",
      "bg-[#1c1c20] text-zinc-100 border-white/[0.15] shadow-[0_20px_48px_-12px_rgba(0,0,0,0.75),0_6px_16px_-3px_rgba(0,0,0,0.48),inset_0_1px_0_0_rgba(255,255,255,0.18)]",
      "bg-white text-zinc-900 border-black/[0.11] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.16),0_4px_12px_-2px_rgba(0,0,0,0.07),inset_0_1px_0_0_rgba(255,255,255,1)] dark:bg-[#1c1c20] dark:text-zinc-100 dark:border-white/[0.15] dark:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.75),0_6px_16px_-3px_rgba(0,0,0,0.48),inset_0_1px_0_0_rgba(255,255,255,0.18)]"
    )
    const recessed = isCollapsedBehind
      ? selectTone(
          theme,
          "bg-[#f5f5f7] border-black/[0.12]",
          "bg-[#151519] border-white/[0.13]",
          "bg-[#f5f5f7] border-black/[0.12] dark:bg-[#151519] dark:border-white/[0.13]"
        )
      : "brightness-100"
    return `${surface} ${recessed}`
  }

  const lightDensity = isFrontStacked ? "bg-[#fcfcfd]/98" : "bg-[#fbfbfd]/92"
  const darkDensity = isFrontStacked ? "bg-[#1a1a1f]/98" : "bg-[#1c1c20]/92"
  const autoDarkDensity = isFrontStacked
    ? "dark:bg-[#1a1a1f]/98"
    : "dark:bg-[#1c1c20]/92"

  const surface = selectTone(
    theme,
    `${lightDensity} backdrop-blur-[28px] backdrop-saturate-[180%] text-zinc-900 border-black/[0.1] shadow-[0_16px_38px_-10px_rgba(0,0,0,0.18),0_4px_14px_-2px_rgba(0,0,0,0.08),inset_0_1px_0_0_rgba(255,255,255,0.9),inset_0_-1px_0_0_rgba(0,0,0,0.05)]`,
    `${darkDensity} backdrop-blur-[28px] backdrop-saturate-[180%] text-zinc-100 border-white/[0.15] shadow-[0_22px_50px_-12px_rgba(0,0,0,0.75),0_6px_18px_-3px_rgba(0,0,0,0.48),inset_0_1px_0_0_rgba(255,255,255,0.2),inset_0_-1px_0_0_rgba(255,255,255,0.06)]`,
    `${lightDensity} ${autoDarkDensity} backdrop-blur-[28px] backdrop-saturate-[180%] text-zinc-900 border-black/[0.1] shadow-[0_16px_38px_-10px_rgba(0,0,0,0.18),0_4px_14px_-2px_rgba(0,0,0,0.08),inset_0_1px_0_0_rgba(255,255,255,0.9),inset_0_-1px_0_0_rgba(0,0,0,0.05)] dark:text-zinc-100 dark:border-white/[0.15] dark:shadow-[0_22px_50px_-12px_rgba(0,0,0,0.75),0_6px_18px_-3px_rgba(0,0,0,0.48),inset_0_1px_0_0_rgba(255,255,255,0.2),inset_0_-1px_0_0_rgba(255,255,255,0.06)]`
  )

  const recessed = isCollapsedBehind
    ? selectTone(
        theme,
        "bg-[#f3f4f6]/96 border-black/[0.12]",
        "bg-[#141418]/96 border-white/[0.14]",
        "bg-[#f3f4f6]/96 border-black/[0.12] dark:bg-[#141418]/96 dark:border-white/[0.14]"
      )
    : "brightness-100"

  return `${surface} ${recessed}`
}
