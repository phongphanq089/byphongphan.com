/* eslint-disable react-hooks/set-state-in-effect */
import { createContext, useContext, useEffect, useState } from "react"
import { flushSync } from "react-dom"

import {
  type SweepFrom,
  sweepFrom,
  sweepPage,
} from "@/shared/lib/client/liquid-glass-sweep/glass-sweep"

export type Theme = "dark" | "light" | "system"
export type ResolvedTheme = "dark" | "light"

export type SetThemeOptions = {
  /** Element that triggered the theme change; plays the liquid-glass sweep from it when supported. */
  trigger?: Element | null
  /** Direction of the sweep wave (defaults to "center"). */
  from?: SweepFrom
}

// Tuned for light <-> dark transitions: snappy lean, narrow color band, soft edge.
const THEME_SWEEP_TUNE = {
  gather: 180,
  hold: 1,
  strike: 1,
  snap: 180,
  release: 160,
  run: 1400,
  tight: 24,
  curve: 0.12,
  alpha: 1.1,
  brightness: 1.15,
  dim: 1.15,
  swell: 0.15,
  tones: 0,
  soft: 1.2,
  dusk: 0.06,
} as const

export type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

export type ThemeProviderState = {
  theme: Theme
  resolvedTheme: ResolvedTheme
  isDark: boolean
  setTheme: (theme: Theme, options?: SetThemeOptions) => void
}

const initialState: ThemeProviderState = {
  theme: "system",
  resolvedTheme: "dark",
  isDark: true,
  setTheme: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

function applyThemeToDOM(t: Theme) {
  if (typeof window === "undefined") return
  const root = window.document.documentElement

  const resolved =
    t === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : t

  const isDark = root.classList.contains("dark")
  const isLight = root.classList.contains("light")

  // Bail out early if DOM already has the desired theme class to avoid layout reflows
  if (resolved === "dark" && isDark && !isLight) return
  if (resolved === "light" && isLight && !isDark) return

  if (resolved === "dark") {
    root.classList.add("dark")
    root.classList.remove("light")
  } else {
    root.classList.add("light")
    root.classList.remove("dark")
  }
}

function disableTransitionsTemporarily() {
  if (typeof document === "undefined") return () => {}
  const css = document.createElement("style")
  css.appendChild(
    document.createTextNode(
      `*, *::before, *::after {
        -webkit-transition: none !important;
        -moz-transition: none !important;
        -o-transition: none !important;
        -ms-transition: none !important;
        transition: none !important;
      }`
    )
  )
  document.head.appendChild(css)

  return () => {
    // Re-enable transitions on next animation frame without forcing synchronous layout reflow
    requestAnimationFrame(() => {
      if (document.head.contains(css)) {
        document.head.removeChild(css)
      }
    })
  }
}

const getSystemTheme = (): ResolvedTheme => {
  if (typeof window !== "undefined") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light"
  }
  return "dark"
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem(storageKey) as Theme) || defaultTheme
    }
    return defaultTheme
  })

  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => {
    if (theme === "system") {
      return getSystemTheme()
    }
    return theme
  })

  useEffect(() => {
    applyThemeToDOM(theme)

    if (theme === "system") {
      setResolvedTheme(getSystemTheme())
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
      const handleChange = () => {
        applyThemeToDOM("system")
        setResolvedTheme(mediaQuery.matches ? "dark" : "light")
      }
      mediaQuery.addEventListener("change", handleChange)
      return () => mediaQuery.removeEventListener("change", handleChange)
    } else {
      setResolvedTheme(theme)
    }
  }, [theme])

  const switchTheme = (newTheme: Theme, options?: SetThemeOptions) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(storageKey, newTheme)
    }

    const updateStateAndDOM = () => {
      applyThemeToDOM(newTheme)
      setTheme(newTheme)
      setResolvedTheme(newTheme === "system" ? getSystemTheme() : newTheme)
    }

    if (options?.trigger) {
      const swept = sweepPage({
        ...sweepFrom(options.trigger, options.from ?? "center"),
        look: "band",
        tune: THEME_SWEEP_TUNE,
        work: Promise.resolve(),
        change: () => {
          flushSync(updateStateAndDOM)
        },
      })
      if (swept) return
    }

    const hasViewTransition =
      typeof document !== "undefined" &&
      "startViewTransition" in document &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !options?.trigger

    if (hasViewTransition) {
      document.startViewTransition(updateStateAndDOM)
      return
    }

    // Fallback for browsers without View Transitions API or when sweep did not play
    const restoreTransitions = disableTransitionsTemporarily()
    updateStateAndDOM()
    restoreTransitions()
  }

  const value = {
    theme,
    resolvedTheme,
    isDark: resolvedTheme === "dark",
    setTheme: switchTheme,
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}
